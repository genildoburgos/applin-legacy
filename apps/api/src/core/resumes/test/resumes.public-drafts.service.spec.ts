import { Test, TestingModule } from '@nestjs/testing';
import { PutCommand } from '@aws-sdk/lib-dynamodb';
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
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResumesService,
        { provide: 'DYNAMO_CLIENT', useValue: dynamoClient },
        { provide: CandidateProfilesService, useValue: candidateProfiles },
        { provide: OptimizationAgentService, useValue: {} },
        { provide: ResumeParserService, useValue: {} },
        { provide: ExtractionAgentService, useValue: {} },
        { provide: AnalysisService, useValue: {} },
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
});
