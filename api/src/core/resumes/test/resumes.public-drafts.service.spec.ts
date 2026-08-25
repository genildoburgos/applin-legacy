import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AnalysisService } from '../analysis.service';
import { CandidateProfilesService } from '../candidate-profiles.service';
import { ResumeExtractionsService } from '../resume-extractions.service';
import { ResumesService } from '../resumes.service';
import { ExtractionAgentService } from '../../../infrastructure/ai/extraction-agent/extraction-agent.service';
import { OptimizationAgentService } from '../../../infrastructure/ai/optimization-agent/optimization-agent.service';
import { ResumeParserService } from '../../../infrastructure/renderer/services/resume-parser.service';
import type {
  ResumeEntity,
  PublicResumeGenerationStatus,
} from '../entities/resume.entity';

interface DynamoCommandLike {
  input: {
    Item?: ResumeEntity;
    Key?: { id: string };
    ExpressionAttributeValues?: Record<string, unknown>;
  };
}

describe('ResumesService public drafts', () => {
  let service: ResumesService;
  let store: Map<string, ResumeEntity>;

  const candidateProfiles = {
    upsertByUserId: jest.fn().mockResolvedValue({
      id: 'candidate-1',
      userId: 'anon_candidate@example.com',
    }),
    getByUserId: jest.fn().mockResolvedValue({
      id: 'candidate-1',
      userId: 'anon_candidate@example.com',
    }),
    getById: jest.fn().mockResolvedValue({
      id: 'candidate-1',
      userId: 'anon_candidate@example.com',
    }),
  };

  const createDto = {
    idempotencyKey: 'create-key-00000001',
    email: 'candidate@example.com',
    rawText: 'Experiência real do candidato',
    jobDescription: 'Descrição da vaga alvo',
    targetLanguage: 'pt' as const,
    consentGiven: false,
  };

  beforeEach(async () => {
    process.env.PUBLIC_DRAFT_SECRET =
      'test-public-draft-secret-with-32-characters';
    store = new Map<string, ResumeEntity>();
    const dynamoClient = {
      send: jest.fn(async (command: DynamoCommandLike) => {
        const commandName = command.constructor.name;
        if (commandName === 'PutCommand') {
          const item = command.input.Item as ResumeEntity;
          if (store.has(item.id) && 'ConditionExpression' in command.input) {
            const error = new Error('conditional');
            error.name = 'ConditionalCheckFailedException';
            throw error;
          }
          store.set(item.id, structuredClone(item));
          return {};
        }
        if (commandName === 'GetCommand') {
          const id = command.input.Key?.id as string;
          return {
            Item: store.get(id) ? structuredClone(store.get(id)) : undefined,
          };
        }
        if (commandName === 'UpdateCommand') {
          const id = command.input.Key?.id as string;
          const item = store.get(id);
          if (!item) return {};
          const values = command.input.ExpressionAttributeValues ?? {};
          if (values[':queued'] === 'QUEUED') {
            if (
              item.generationStatus !== 'DRAFT' ||
              item.finalizeIdempotencyHash
            ) {
              const error = new Error('conditional');
              error.name = 'ConditionalCheckFailedException';
              throw error;
            }
            item.generationStatus = 'QUEUED';
            item.finalizeIdempotencyHash = values[':hash'] as string;
          } else if (values[':processing'] === 'PROCESSING') {
            item.generationStatus = 'PROCESSING';
          } else if (values[':failed'] === 'FAILED') {
            item.generationStatus = 'FAILED';
            item.generationError = values[':error'] as string;
          }
          item.updatedAt = values[':updatedAt'] as number;
          store.set(id, structuredClone(item));
          return {};
        }
        return {};
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResumesService,
        { provide: 'DYNAMO_CLIENT', useValue: dynamoClient },
        { provide: CandidateProfilesService, useValue: candidateProfiles },
        {
          provide: OptimizationAgentService,
          useValue: { optimize: jest.fn() },
        },
        {
          provide: ResumeParserService,
          useValue: { parseFromText: jest.fn() },
        },
        {
          provide: ExtractionAgentService,
          useValue: { extractFromDocumentText: jest.fn() },
        },
        {
          provide: AnalysisService,
          useValue: { create: jest.fn(), getByResumeId: jest.fn().mockResolvedValue(null) },
        },
        {
          provide: ResumeExtractionsService,
          useValue: {
            isImageMimeType: jest.fn().mockReturnValue(false),
            createSourceHashFromText: jest.fn().mockReturnValue('source-hash'),
          },
        },
      ],
    }).compile();
    service = module.get(ResumesService);
  });

  afterEach(() => {
    delete process.env.PUBLIC_DRAFT_SECRET;
    jest.useRealTimers();
  });

  it('creates an encrypted public draft and protects its public token', async () => {
    const result = await service.createPublicDraft(createDto);
    const persisted = store.get(result.draftId);

    expect(result).toMatchObject({ status: 'DRAFT' });
    expect(result.publicEditToken).toHaveLength(64);
    expect(persisted).toMatchObject({
      plan: 'FREE',
      generationStatus: 'DRAFT',
      candidateId: 'candidate-1',
    });
    expect(persisted?.publicEditTokenHash).not.toBe(result.publicEditToken);
    expect(persisted?.draftPayload?.ciphertext).not.toContain(
      createDto.rawText,
    );
  });

  it('derives an ATS target from the profession when the public job step is skipped', async () => {
    const result = await service.createPublicDraft({
      ...createDto,
      idempotencyKey: 'create-no-job-000001',
      jobDescription: '',
      profession: 'Analista de dados',
    });
    const persisted = store.get(result.draftId);
    const decryptDraftPayload = (
      service as unknown as {
        decryptDraftPayload: (resume: ResumeEntity, token: string) => { jobDescription: string };
      }
    ).decryptDraftPayload;

    expect(decryptDraftPayload.call(service, persisted as ResumeEntity, result.publicEditToken)).toMatchObject({
      jobDescription: 'Atuação profissional desejada: Analista de dados',
    });
  });

  it('uses a generic ATS target when neither a job nor a profession is provided', async () => {
    const result = await service.createPublicDraft({
      ...createDto,
      idempotencyKey: 'create-no-target-0001',
      jobDescription: '',
    });
    const persisted = store.get(result.draftId);
    const decryptDraftPayload = (
      service as unknown as {
        decryptDraftPayload: (resume: ResumeEntity, token: string) => { jobDescription: string };
      }
    ).decryptDraftPayload;

    expect(decryptDraftPayload.call(service, persisted as ResumeEntity, result.publicEditToken)).toMatchObject({
      jobDescription: 'Objetivo profissional geral para otimização ATS.',
    });
  });

  it('returns the same draft and token for a duplicate create key', async () => {
    const first = await service.createPublicDraft(createDto);
    const second = await service.createPublicDraft(createDto);

    expect(second).toEqual(first);
    expect(store.size).toBe(1);
  });

  it('persists upload drafts by reusable extraction identity without storing the file', async () => {
    const result = await service.createPublicDraft({
      ...createDto,
      idempotencyKey: 'upload-key-00000001',
      rawText: undefined,
      extractionId: 'extraction-1',
      extractionToken: 'extraction-token',
      extractionSourceHash: 'source-hash',
    });

    const persisted = store.get(result.draftId);
    expect(persisted?.generationStatus).toBe('DRAFT');
    expect(persisted?.draftPayload?.ciphertext).toBeTruthy();
    expect(JSON.stringify(persisted)).not.toContain('fileBase64');
  });

  it('finalizes once and returns QUEUED for duplicate finalize calls', async () => {
    jest.useFakeTimers();
    const draft = await service.createPublicDraft(createDto);
    const finalizeDto = {
      idempotencyKey: 'final-key-00000001',
      intent: 'FREE' as const,
    };

    const first = await service.finalizePublicDraft(
      draft.draftId,
      finalizeDto,
      draft.publicEditToken,
    );
    const second = await service.finalizePublicDraft(
      draft.draftId,
      finalizeDto,
      draft.publicEditToken,
    );

    expect(first).toEqual({ draftId: draft.draftId, status: 'QUEUED' });
    expect(second).toEqual(first);
    expect(store.get(draft.draftId)?.generationStatus).toBe('QUEUED');
  });

  it('recovers a finalized draft and keeps finalize idempotent after refresh', async () => {
    jest.useFakeTimers();
    const draft = await service.createPublicDraft(createDto);
    const finalizeDto = {
      idempotencyKey: 'final-key-00000001',
      intent: 'FREE' as const,
    };
    await service.finalizePublicDraft(
      draft.draftId,
      finalizeDto,
      draft.publicEditToken,
    );

    const recovered = await service.recoverPublicDraft(
      draft.draftId,
      draft.publicEditToken,
    );
    const repeated = await service.finalizePublicDraft(
      draft.draftId,
      finalizeDto,
      draft.publicEditToken,
    );

    expect(recovered).toMatchObject({
      draftId: draft.draftId,
      resumeId: draft.draftId,
      publicEditToken: draft.publicEditToken,
      status: 'QUEUED',
      generationStatus: 'QUEUED',
    });
    expect(repeated).toEqual({ draftId: draft.draftId, status: 'QUEUED' });
  });

  it.each<PublicResumeGenerationStatus>(['DRAFT', 'PROCESSING', 'FAILED'])(
    'recovers persisted %s state without restarting generation',
    async (status) => {
      const draft = await service.createPublicDraft(createDto);
      const persisted = store.get(draft.draftId) as ResumeEntity;
      persisted.generationStatus = status;
      if (status === 'FAILED') persisted.generationError = 'GENERATION_FAILED';
      store.set(draft.draftId, persisted);

      const recovered = await service.recoverPublicDraft(
        draft.draftId,
        draft.publicEditToken,
      );

      expect(recovered).toMatchObject({
        resumeId: draft.draftId,
        status,
        generationStatus: status,
      });
      expect(recovered.error).toBe(
        status === 'FAILED' ? 'GENERATION_FAILED' : undefined,
      );
      expect(recovered.result).toBeUndefined();
    },
  );

  it('recovers the persisted result after completion', async () => {
    const draft = await service.createPublicDraft(createDto);
    const persisted = store.get(draft.draftId) as ResumeEntity;
    persisted.generationStatus = 'COMPLETED';
    persisted.data = { name: 'Candidate' };
    store.set(draft.draftId, persisted);

    const recovered = await service.recoverPublicDraft(
      draft.draftId,
      draft.publicEditToken,
    );

    expect(recovered).toMatchObject({
      resumeId: draft.draftId,
      status: 'COMPLETED',
      result: {
        resumeId: draft.draftId,
        previewData: { name: 'Candidate' },
      },
    });
  });

  it('rejects recovery with an invalid public token', async () => {
    const draft = await service.createPublicDraft(createDto);

    await expect(
      service.recoverPublicDraft(draft.draftId, 'invalid-token'),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rejects recovery after the public token expires', async () => {
    const draft = await service.createPublicDraft(createDto);
    const persisted = store.get(draft.draftId) as ResumeEntity;
    persisted.publicEditTokenIssuedAt = Date.now() - 8 * 24 * 60 * 60 * 1000;
    store.set(draft.draftId, persisted);

    await expect(
      service.recoverPublicDraft(draft.draftId, draft.publicEditToken),
    ).rejects.toMatchObject({ status: 410 });
  });

  it.each<PublicResumeGenerationStatus>([
    'QUEUED',
    'PROCESSING',
    'COMPLETED',
    'FAILED',
  ])('returns the %s generation status', async (status) => {
    const draft = await service.createPublicDraft(createDto);
    const persisted = store.get(draft.draftId) as ResumeEntity;
    persisted.generationStatus = status;
    if (status === 'FAILED') persisted.generationError = 'GENERATION_FAILED';
    store.set(draft.draftId, persisted);

    const result = await service.getPublicDraftStatus(
      draft.draftId,
      draft.publicEditToken,
    );

    expect(result.status).toBe(status);
    expect(result.resumeId).toBe(
      status === 'COMPLETED' ? draft.draftId : undefined,
    );
    expect(result.error).toBe(
      status === 'FAILED' ? 'GENERATION_FAILED' : undefined,
    );
  });

  it('rejects an invalid public token', async () => {
    const draft = await service.createPublicDraft(createDto);

    await expect(
      service.getPublicDraftStatus(draft.draftId, 'invalid-token'),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rejects a missing draft', async () => {
    await expect(
      service.getPublicDraftStatus('draft_missing', 'invalid-token'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
