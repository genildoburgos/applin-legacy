import { Test, TestingModule } from '@nestjs/testing';
import { GetCommand, PutCommand, ScanCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { ResumesService } from '../resumes.service';
import { CandidateProfilesService } from '../candidate-profiles.service';
import { OptimizationAgentService } from '../../../infrastructure/ai/optimization-agent/optimization-agent.service';
import { ResumeParserService } from '../../../infrastructure/renderer/services/resume-parser.service';
import { ExtractionAgentService } from '../../../infrastructure/ai/extraction-agent/extraction-agent.service';
import { AnalysisService } from '../analysis.service';
import { ResumeExtractionsService } from '../resume-extractions.service';

describe('ResumesService public drafts', () => {
  const dynamoClient = { send: jest.fn() };
  const candidateProfiles = {
    upsertByUserId: jest.fn().mockResolvedValue({ id: 'candidate-1' }),
  };
  const resumeExtractions = { getPublicSummary: jest.fn() };
  const optimizationAgent = { optimize: jest.fn() };
  const analysisService = { create: jest.fn().mockResolvedValue(undefined) };
  let service: ResumesService;

  const draft = {
    source: { kind: 'scratch', profile: { name: 'Ana', skills: ['Vendas'] } },
    job: { targetRole: 'Vendedora' },
    preferences: { language: 'pt' },
    contact: { email: 'ana@example.com', consentGiven: true },
  } as const;

  beforeEach(async () => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = 'test-jwt-secret-for-draft-token-encryption';
    process.env.PUBLIC_RESUME_RECOVERY_TIMEOUT_MS = '1000';
    process.env.PUBLIC_RESUME_MAX_ATTEMPTS = '2';
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResumesService,
        { provide: 'DYNAMO_CLIENT', useValue: dynamoClient },
        { provide: CandidateProfilesService, useValue: candidateProfiles },
        { provide: OptimizationAgentService, useValue: optimizationAgent },
        { provide: ResumeParserService, useValue: {} },
        { provide: ExtractionAgentService, useValue: {} },
        { provide: AnalysisService, useValue: analysisService },
        { provide: ResumeExtractionsService, useValue: resumeExtractions },
      ],
    }).compile();
    service = module.get<ResumesService>(ResumesService);
  });

  it('persists a draft with a public token and safe extraction summary', async () => {
    dynamoClient.send.mockResolvedValueOnce({});

    const result = await service.createPublicDraft(draft, 'draft-key-1');

    expect(result).toMatchObject({
      contractVersion: 'v2',
      generationStatus: 'DRAFT',
      fulfillmentStatus: 'NOT_PAID',
      resumeId: expect.stringMatching(/^draft_/),
      extractionSummary: expect.objectContaining({
        name: 'Ana',
        counts: expect.objectContaining({ experiences: 0 }),
      }),
    });
    expect(result.extractionSummary).not.toHaveProperty('email');
    const storedItem = dynamoClient.send.mock.calls[0][0].input.Item;
    expect(storedItem.publicEditToken).toBeUndefined();
    expect(storedItem.publicEditTokenCiphertext).toEqual(expect.any(String));
    expect(storedItem.publicEditTokenHash).not.toBe(result.publicEditToken);
    expect(dynamoClient.send).toHaveBeenCalledWith(expect.any(PutCommand));
  });

  it('reuses the same draft for a repeated idempotency key', async () => {
    const first = await service.createPublicDraft(draft, 'draft-key-2');
    const stored = dynamoClient.send.mock.calls[0][0].input.Item;
    dynamoClient.send.mockRejectedValueOnce({ name: 'ConditionalCheckFailedException' });
    dynamoClient.send.mockResolvedValueOnce({ Item: stored });

    await expect(service.createPublicDraft(draft, 'draft-key-2')).resolves.toMatchObject({
      resumeId: first.resumeId,
      generationStatus: 'DRAFT',
    });
  });

  it('rejects the same key with a different payload', async () => {
    await service.createPublicDraft(draft, 'draft-key-conflict');
    const stored = dynamoClient.send.mock.calls[0][0].input.Item;
    dynamoClient.send.mockRejectedValueOnce({ name: 'ConditionalCheckFailedException' });
    dynamoClient.send.mockResolvedValueOnce({ Item: stored });

    await expect(service.createPublicDraft({ ...draft, job: { targetRole: 'Outra vaga' } }, 'draft-key-conflict'))
      .rejects.toThrow('Idempotency-Key já foi usada com outro payload');
  });

  it('creates different random tokens for different idempotency keys', async () => {
    dynamoClient.send.mockResolvedValue({});
    const first = await service.createPublicDraft(draft, 'draft-key-a');
    const second = await service.createPublicDraft(draft, 'draft-key-b');
    expect(first.resumeId).not.toBe(second.resumeId);
    expect(first.publicEditToken).not.toBe(second.publicEditToken);
  });

  it('deduplicates concurrent calls with the same key', async () => {
    let persisted: Record<string, unknown> | undefined;
    dynamoClient.send.mockImplementation(async (command: PutCommand) => {
      if (command instanceof PutCommand && !persisted) {
        persisted = command.input.Item as Record<string, unknown>;
        return {};
      }
      if (!(command instanceof PutCommand)) return { Item: persisted };
      const error = new Error('conditional conflict');
      error.name = 'ConditionalCheckFailedException';
      throw error;
    });
    const first = service.createPublicDraft(draft, 'draft-key-concurrent');
    const second = service.createPublicDraft(draft, 'draft-key-concurrent');
    const results = await Promise.all([first, second]);
    expect(results[0].resumeId).toBe(results[1].resumeId);
    expect(results[0].publicEditToken).toBe(results[1].publicEditToken);
  });

  it('uses the safe summary from an authorized completed extraction', async () => {
    resumeExtractions.getPublicSummary.mockResolvedValueOnce({
      available: true,
      name: 'Extraída',
      counts: { experiences: 2, education: 1, courses: 1, projects: 0 },
      skillGroups: ['Atendimento'],
      missingFields: ['phone'],
      canEdit: true,
    });
    dynamoClient.send.mockResolvedValueOnce({});

    const result = await service.createPublicDraft({
      ...draft,
      source: { kind: 'existing', extractionId: 'ext-1', extractionToken: 'token-1' },
    }, 'draft-key-3');

    expect(result.extractionSummary).toMatchObject({ name: 'Extraída', available: true });
    expect(resumeExtractions.getPublicSummary).toHaveBeenCalledWith('ext-1', 'token-1');
  });

  it('authorizes status with the original token and never exposes full resume data', async () => {
    dynamoClient.send.mockResolvedValueOnce({});
    const draftResponse = await service.createPublicDraft({
      ...draft,
      source: { kind: 'scratch', profile: { name: 'Ana', email: 'ana@example.com', experience: [{ role: 'Vendedora' }] } },
    }, 'draft-key-status');
    const stored = dynamoClient.send.mock.calls[0][0].input.Item;
    dynamoClient.send.mockResolvedValue({ Item: stored });

    await expect(service.getPublicDraftStatus(draftResponse.resumeId, draftResponse.publicEditToken))
      .resolves.toMatchObject({ generationStatus: 'DRAFT', previewAvailable: true });
    await expect(service.getPublicDraftStatus(draftResponse.resumeId, 'incorrect-token')).rejects.toThrow();
    const status = await service.getPublicDraftStatus(draftResponse.resumeId, draftResponse.publicEditToken);
    expect(status).not.toHaveProperty('data');
    expect(status).not.toHaveProperty('resumeData');
  });

  it('finalizes a free draft once and returns the completed status on repetition', async () => {
    const persisted: Record<string, any> = {};
    optimizationAgent.optimize.mockResolvedValue({
      resumeData: { name: 'Ana otimizada', template_key: 'harvard' },
      analysis: { alignmentScore: 88, improvements: [], strengths: [], attentionPoints: [], recommendations: [], resultSummary: 'Pronto' },
      warnings: [],
    });
    dynamoClient.send.mockImplementation(async (command: any) => {
      if (command instanceof PutCommand) {
        Object.assign(persisted, command.input.Item);
        return {};
      }
      if (command instanceof GetCommand) return { Item: persisted };
      if (command instanceof UpdateCommand) {
        const values = command.input.ExpressionAttributeValues ?? {};
        if (values[':draft'] && !['DRAFT', 'FAILED'].includes(persisted.generationStatus)) {
          const error = new Error('conditional conflict');
          error.name = 'ConditionalCheckFailedException';
          throw error;
        }
        if (values[':queued'] && persisted.generationStatus !== 'QUEUED') {
          persisted.generationStatus = 'QUEUED';
        } else if (values[':processing']) {
          persisted.generationStatus = 'PROCESSING';
        }
        if (values[':completed']) {
          persisted.generationStatus = 'COMPLETED';
          persisted.data = values[':data'];
        }
        persisted.finalizeIdempotencyKeyHash = values[':keyHash'] ?? persisted.finalizeIdempotencyKeyHash;
        persisted.finalizeIdempotencyPayloadHash = values[':payloadHash'] ?? persisted.finalizeIdempotencyPayloadHash;
        persisted.generationAttempt = values[':one'] ? (persisted.generationAttempt ?? 0) + 1 : persisted.generationAttempt;
        return {};
      }
      return {};
    });
    const draftResponse = await service.createPublicDraft(draft, 'draft-finalize');
    const result = await service.finalizePublicDraft(draftResponse.resumeId, draftResponse.publicEditToken, 'finalize-1', { mode: 'FREE' });
    expect(result.generationStatus).toBe('COMPLETED');
    expect(optimizationAgent.optimize).toHaveBeenCalledTimes(1);
    await expect(service.finalizePublicDraft(draftResponse.resumeId, draftResponse.publicEditToken, 'finalize-1', { mode: 'FREE' }))
      .resolves.toMatchObject({ generationStatus: 'COMPLETED' });
    expect(optimizationAgent.optimize).toHaveBeenCalledTimes(1);
  });

  it('marks a transient generation failure and recovers on a new retry key', async () => {
    const persisted: Record<string, any> = {};
    optimizationAgent.optimize
      .mockRejectedValueOnce(new Error('temporary AI outage'))
      .mockResolvedValueOnce({
        resumeData: { name: 'Recuperada', template_key: 'harvard' },
        analysis: { alignmentScore: 72, improvements: [], strengths: [], attentionPoints: [], recommendations: [], resultSummary: 'Recuperada' },
        warnings: [],
      });
    dynamoClient.send.mockImplementation(async (command: any) => {
      if (command instanceof PutCommand) { Object.assign(persisted, command.input.Item); return {}; }
      if (command instanceof GetCommand) return { Item: persisted };
      if (command instanceof UpdateCommand) {
        const values = command.input.ExpressionAttributeValues ?? {};
        if (values[':draft'] && !['DRAFT', 'FAILED'].includes(persisted.generationStatus)) {
          const error = new Error('conditional conflict'); error.name = 'ConditionalCheckFailedException'; throw error;
        }
        if (values[':queued']) persisted.generationStatus = 'QUEUED';
        if (values[':processing']) persisted.generationStatus = 'PROCESSING';
        if (values[':failed']) persisted.generationStatus = 'FAILED';
        if (values[':completed']) { persisted.generationStatus = 'COMPLETED'; persisted.data = values[':data']; }
        persisted.finalizeIdempotencyKeyHash = values[':keyHash'] ?? persisted.finalizeIdempotencyKeyHash;
        persisted.finalizeIdempotencyPayloadHash = values[':payloadHash'] ?? persisted.finalizeIdempotencyPayloadHash;
        return {};
      }
      return {};
    });
    const draftResponse = await service.createPublicDraft(draft, 'draft-retry');
    await expect(service.finalizePublicDraft(draftResponse.resumeId, draftResponse.publicEditToken, 'finalize-fail', { mode: 'FREE' }))
      .resolves.toMatchObject({ generationStatus: 'FAILED' });
    await expect(service.finalizePublicDraft(draftResponse.resumeId, draftResponse.publicEditToken, 'finalize-retry', { mode: 'FREE' }))
      .resolves.toMatchObject({ generationStatus: 'COMPLETED' });
    expect(optimizationAgent.optimize).toHaveBeenCalledTimes(2);
  });

  it('does not allow paid pre-generation finalization', async () => {
    dynamoClient.send.mockResolvedValueOnce({});
    const draftResponse = await service.createPublicDraft(draft, 'draft-paid-blocked');
    const stored = dynamoClient.send.mock.calls[0][0].input.Item;
    dynamoClient.send.mockResolvedValue({ Item: stored });
    await expect(service.finalizePublicDraft(draftResponse.resumeId, draftResponse.publicEditToken, 'finalize-paid', { mode: 'PAID', offerId: 'COMPLETE' }))
      .rejects.toThrow('Pagamento pré-geração não está disponível nesta onda.');
  });

  it('claims only one inline generation for concurrent finalization calls', async () => {
    const persisted: Record<string, any> = {};
    dynamoClient.send.mockImplementation(async (command: any) => {
      if (command instanceof PutCommand) { Object.assign(persisted, command.input.Item); return {}; }
      if (command instanceof GetCommand) return { Item: persisted };
      if (command instanceof UpdateCommand) {
        if (command.input.ExpressionAttributeValues?.[':draft']) {
          if (persisted.generationStatus !== 'DRAFT') { const error = new Error('conditional conflict'); error.name = 'ConditionalCheckFailedException'; throw error; }
          persisted.generationStatus = 'QUEUED';
          persisted.finalizeIdempotencyKeyHash = command.input.ExpressionAttributeValues[':keyHash'];
          persisted.finalizeIdempotencyPayloadHash = command.input.ExpressionAttributeValues[':payloadHash'];
        }
        return {};
      }
      return {};
    });
    const draftResponse = await service.createPublicDraft(draft, 'draft-concurrent-finalize');
    const dispatch = jest.spyOn(service as any, 'dispatchPublicDraft').mockResolvedValue(undefined);
    const results = await Promise.all([
      service.finalizePublicDraft(draftResponse.resumeId, draftResponse.publicEditToken, 'finalize-concurrent', { mode: 'FREE' }),
      service.finalizePublicDraft(draftResponse.resumeId, draftResponse.publicEditToken, 'finalize-concurrent', { mode: 'FREE' }),
    ]);
    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(results[0].resumeId).toBe(results[1].resumeId);
    dispatch.mockRestore();
  });

  it('recovers abandoned queued and processing drafts but skips healthy and completed drafts', async () => {
    const now = 10_000;
    const staleQueued = { id: 'queued', generationStatus: 'QUEUED', generationAttempt: 1, generationQueuedAt: 1_000 };
    const staleProcessing = { id: 'processing', generationStatus: 'PROCESSING', generationAttempt: 1, generationProcessingStartedAt: 1_000 };
    const healthy = { id: 'healthy', generationStatus: 'PROCESSING', generationAttempt: 1, generationProcessingStartedAt: 9_500 };
    const completed = { id: 'completed', generationStatus: 'COMPLETED', generationAttempt: 1, generationProcessingStartedAt: 1_000 };
    dynamoClient.send.mockImplementation(async (command: any) => {
      if (command instanceof ScanCommand) return { Items: [staleQueued, staleProcessing, healthy, completed] };
      return {};
    });
    const dispatch = jest.spyOn(service as any, 'dispatchPublicDraft').mockResolvedValue(undefined);

    await expect(service.recoverAbandonedPublicDrafts(now)).resolves.toEqual({
      scanned: 4,
      claimed: 2,
      skipped: 2,
    });
    expect(dispatch).toHaveBeenCalledTimes(2);
    expect(dispatch.mock.calls.map(([id]) => id)).toEqual(['queued', 'processing']);
    expect(dynamoClient.send).toHaveBeenCalledWith(expect.any(ScanCommand));
    dispatch.mockRestore();
  });

  it('uses a persistent compare-and-set lock when two recoverers race', async () => {
    const now = 10_000;
    const stale = { id: 'race', generationStatus: 'PROCESSING', generationAttempt: 1, generationProcessingStartedAt: 1_000 };
    let claimed = false;
    dynamoClient.send.mockImplementation(async (command: any) => {
      if (command instanceof ScanCommand) return { Items: [stale] };
      if (command instanceof UpdateCommand) {
        if (claimed) {
          const error = new Error('conditional conflict');
          error.name = 'ConditionalCheckFailedException';
          throw error;
        }
        claimed = true;
      }
      return {};
    });
    const dispatch = jest.spyOn(service as any, 'dispatchPublicDraft').mockResolvedValue(undefined);

    await Promise.all([
      service.recoverAbandonedPublicDrafts(now),
      service.recoverAbandonedPublicDrafts(now),
    ]);

    expect(dispatch).toHaveBeenCalledTimes(1);
    dispatch.mockRestore();
  });

  it('marks an abandoned draft as failed when the persisted attempt limit is reached', async () => {
    const stale = { id: 'exhausted', generationStatus: 'QUEUED', generationAttempt: 2, generationQueuedAt: 1_000 };
    dynamoClient.send.mockImplementation(async (command: any) => {
      if (command instanceof ScanCommand) return { Items: [stale] };
      return {};
    });

    await expect(service.recoverAbandonedPublicDrafts(10_000)).resolves.toMatchObject({ claimed: 0, skipped: 1 });
    const update = dynamoClient.send.mock.calls.find(([command]) => command instanceof UpdateCommand)?.[0] as UpdateCommand;
    expect(update.input.UpdateExpression).toContain('#generationStatus = :failed');
    expect(update.input.ExpressionAttributeValues?.[':generationFailed']).toBe('GENERATION_FAILED');
  });
});
