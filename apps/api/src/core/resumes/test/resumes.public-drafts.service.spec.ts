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
});
