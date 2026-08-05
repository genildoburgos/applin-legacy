import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException, GoneException } from '@nestjs/common';
import { ResumesService } from '../resumes.service';
import { CandidateProfilesService } from '../candidate-profiles.service';
import { OptimizationAgentService } from '../../../infrastructure/ai/optimization-agent/optimization-agent.service';

import { ResumeParserService } from '../../../infrastructure/renderer/services/resume-parser.service';
import { ExtractionAgentService } from '../../../infrastructure/ai/extraction-agent/extraction-agent.service';
import { AnalysisService } from '../analysis.service';
import { ResumeExtractionsService } from '../resume-extractions.service';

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

        { provide: AnalysisService, useValue: {} },
        { provide: ResumeExtractionsService, useValue: {} },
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

        { provide: AnalysisService, useValue: {} },
        { provide: ResumeExtractionsService, useValue: {} },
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

  it('rejects protected public edits before COMPLETE', async () => {
    const now = 1_700_000_000_000;
    jest.spyOn(Date, 'now').mockReturnValue(now);
    dynamoClientMock.send
      .mockResolvedValueOnce({
        Item: {
          id: 'resume-1',
          candidateId: 'cand-1',
          data: { template_key: 'harvard', name: 'Ana', experience: [] },
          plan: 'PREMIUM',
          publicEditTokenHash:
            '6ca13d52ca70c883e0f0bb101e425a89e8624de51db2d2392593af6a84118090',
          publicEditTokenIssuedAt: now - 1_000,
          createdAt: now,
          updatedAt: now,
        },
      })
      .mockResolvedValueOnce({ Items: [] });

    await expect(
      service.updatePublicWithToken('resume-1', { data: { experience: [{ role: 'Dev' }] } }, 'abc123'),
    ).rejects.toBeInstanceOf(ForbiddenException);
    jest.restoreAllMocks();
  });

  it('rejects template changes before COMPLETE', async () => {
    const now = 1_700_000_000_000;
    jest.spyOn(Date, 'now').mockReturnValue(now);
    dynamoClientMock.send
      .mockResolvedValueOnce({
        Item: {
          id: 'resume-1',
          candidateId: 'cand-1',
          data: { template_key: 'harvard', name: 'Ana' },
          plan: 'PREMIUM',
          publicEditTokenHash:
            '6ca13d52ca70c883e0f0bb101e425a89e8624de51db2d2392593af6a84118090',
          publicEditTokenIssuedAt: now - 1_000,
          createdAt: now,
          updatedAt: now,
        },
      })
      .mockResolvedValueOnce({ Items: [] });

    await expect(
      service.updatePublicWithToken('resume-1', { data: { template_key: 'modern' } }, 'abc123'),
    ).rejects.toBeInstanceOf(ForbiddenException);
    jest.restoreAllMocks();
  });

  it('allows basic public edits before payment without changing protected sections', async () => {
    const now = 1_700_000_000_000;
    jest.spyOn(Date, 'now').mockReturnValue(now);
    const existing = {
      id: 'resume-1',
      candidateId: 'cand-1',
      data: { template_key: 'harvard', name: 'Ana', experience: [{ role: 'Dev' }] },
      plan: 'PREMIUM',
      publicEditTokenHash:
        '6ca13d52ca70c883e0f0bb101e425a89e8624de51db2d2392593af6a84118090',
      publicEditTokenIssuedAt: now - 1_000,
      createdAt: now,
      updatedAt: now,
    };
    dynamoClientMock.send
      .mockResolvedValueOnce({ Item: existing })
      .mockResolvedValueOnce({ Items: [] })
      .mockResolvedValueOnce({ Item: existing })
      .mockResolvedValueOnce({});
    candidateProfilesServiceMock.getById.mockResolvedValueOnce(null);

    const updated = await service.updatePublicWithToken(
      'resume-1',
      { data: { name: 'Ana Maria', summary: 'Resumo novo' } },
      'abc123',
    );

    expect(updated.data).toMatchObject({
      template_key: 'harvard',
      name: 'Ana Maria',
      summary: 'Resumo novo',
      experience: [{ role: 'Dev' }],
    });
    jest.restoreAllMocks();
  });

  it('keeps PDF_ONLY access limited and COMPLETE access full', async () => {
    const now = 1_700_000_000_000;
    jest.spyOn(Date, 'now').mockReturnValue(now);
    const resume = {
      id: 'resume-1',
      candidateId: 'cand-1',
      data: { template_key: 'harvard' },
      plan: 'PREMIUM',
      publicEditTokenHash:
        '6ca13d52ca70c883e0f0bb101e425a89e8624de51db2d2392593af6a84118090',
      publicEditTokenIssuedAt: now - 1_000,
      createdAt: now,
      updatedAt: now,
    };
    dynamoClientMock.send
      .mockResolvedValueOnce({ Item: resume })
      .mockResolvedValueOnce({ Items: [{ offerId: 'PDF_ONLY' }] })
      .mockResolvedValueOnce({ Item: resume })
      .mockResolvedValueOnce({ Items: [{ offerId: 'COMPLETE' }] });

    await expect(service.getPublicResumeAccess('resume-1', 'abc123')).resolves.toMatchObject({
      offerCode: 'PDF_ONLY',
      canDownloadPdf: true,
      canEditFull: false,
      canChangeTemplate: false,
    });
    await expect(service.getPublicResumeAccess('resume-1', 'abc123')).resolves.toMatchObject({
      offerCode: 'COMPLETE',
      canDownloadPdf: true,
      canEditFull: true,
      canChangeTemplate: true,
      canDownloadDocx: true,
      canViewFullReport: true,
    });
    jest.restoreAllMocks();
  });
});
