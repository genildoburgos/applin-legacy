import { Test, TestingModule } from '@nestjs/testing';
import { GoneException } from '@nestjs/common';
import { ResumesService } from '../resumes.service';
import { CandidateProfilesService } from '../candidate-profiles.service';
import { OptimizationAgentService } from '../../../infrastructure/ai/optimization-agent/optimization-agent.service';
import { AnalysisAgentService } from '../../../infrastructure/ai/analysis-agent/analysis-agent.service';
import { ResumeParserService } from '../../../infrastructure/renderer/services/resume-parser.service';
import { ExtractionAgentService } from '../../../infrastructure/ai/extraction-agent/extraction-agent.service';
import { AnalysisService } from '../analysis.service';

describe('ResumesService public access', () => {
  let service: ResumesService;

  const dynamoClientMock = {
    send: jest.fn(),
  };
  const candidateProfilesServiceMock = {
    getById: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    delete process.env.PUBLIC_RESUME_ACCESS_TTL_MS;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResumesService,
        { provide: 'DYNAMO_CLIENT', useValue: dynamoClientMock },
        { provide: CandidateProfilesService, useValue: candidateProfilesServiceMock },
        { provide: OptimizationAgentService, useValue: {} },
        { provide: ResumeParserService, useValue: {} },
        { provide: ExtractionAgentService, useValue: {} },
        { provide: AnalysisAgentService, useValue: {} },
        { provide: AnalysisService, useValue: {} },
      ],
    }).compile();

    service = module.get<ResumesService>(ResumesService);
  });

  it('allows public access while the edit token is within TTL', async () => {
    const now = 1_700_000_000_000;
    jest.spyOn(Date, 'now').mockReturnValue(now);
    dynamoClientMock.send.mockResolvedValueOnce({
      Item: {
        id: 'resume-1',
        candidateId: 'cand-1',
        data: {},
        plan: 'PREMIUM',
        publicEditTokenHash:
          '6ca13d52ca70c883e0f0bb101e425a89e8624de51db2d2392593af6a84118090',
        publicEditTokenIssuedAt: now - 60_000,
        createdAt: now,
        updatedAt: now,
      },
    });

    const resume = await service.assertPublicResumeAccess('resume-1', 'abc123');

    expect(dynamoClientMock.send).toHaveBeenCalledWith(
      expect.objectContaining({
        input: expect.objectContaining({
          Key: { id: 'resume-1' },
        }),
      }),
    );
    expect(resume.id).toBe('resume-1');
    jest.restoreAllMocks();
  });

  it('returns 410 when the public recovery session expired', async () => {
    process.env.PUBLIC_RESUME_ACCESS_TTL_MS = '604800000';
    const now = 1_700_000_000_000;
    jest.spyOn(Date, 'now').mockReturnValue(now);

    const expiredModule: TestingModule = await Test.createTestingModule({
      providers: [
        ResumesService,
        { provide: 'DYNAMO_CLIENT', useValue: dynamoClientMock },
        { provide: CandidateProfilesService, useValue: candidateProfilesServiceMock },
        { provide: OptimizationAgentService, useValue: {} },
        { provide: ResumeParserService, useValue: {} },
        { provide: ExtractionAgentService, useValue: {} },
        { provide: AnalysisAgentService, useValue: {} },
        { provide: AnalysisService, useValue: {} },
      ],
    }).compile();

    service = expiredModule.get<ResumesService>(ResumesService);
    dynamoClientMock.send.mockResolvedValueOnce({
      Item: {
        id: 'resume-1',
        candidateId: 'cand-1',
        data: {},
        plan: 'PREMIUM',
        publicEditTokenHash:
          '6ca13d52ca70c883e0f0bb101e425a89e8624de51db2d2392593af6a84118090',
        publicEditTokenIssuedAt: now - 604800001,
        createdAt: now,
        updatedAt: now,
      },
    });

    await expect(
      service.assertPublicResumeAccess('resume-1', 'abc123'),
    ).rejects.toBeInstanceOf(GoneException);
    jest.restoreAllMocks();
  });

  it('uses the same public access guard for checkout context', async () => {
    const now = 1_700_000_000_000;
    jest.spyOn(Date, 'now').mockReturnValue(now);
    dynamoClientMock.send.mockResolvedValueOnce({
      Item: {
        id: 'resume-1',
        candidateId: 'cand-1',
        data: { template_key: 'linkedin' },
        plan: 'PREMIUM',
        publicEditTokenHash:
          '6ca13d52ca70c883e0f0bb101e425a89e8624de51db2d2392593af6a84118090',
        publicEditTokenIssuedAt: now - 1_000,
        createdAt: now,
        updatedAt: now,
      },
    });
    candidateProfilesServiceMock.getById.mockResolvedValueOnce({
      id: 'cand-1',
      userId: 'anon_test@example.com',
    });

    const context = await service.getPublicResumeCheckoutContext(
      'resume-1',
      'abc123',
    );

    expect(context).toEqual({
      resumeId: 'resume-1',
      candidateId: 'cand-1',
      publicUserId: 'anon_test@example.com',
      email: 'test@example.com',
      templateId: 'linkedin',
    });
    jest.restoreAllMocks();
  });
});
