import { QueryCommand } from '@aws-sdk/lib-dynamodb';
import { Test, TestingModule } from '@nestjs/testing';
import { CandidateProfilesService } from '../../candidate-profiles/candidate-profiles.service';
import { OptimizationAgentService } from '../../../infrastructure/ai/optimization-agent/optimization-agent.service';
import { ResumeParserService } from '../../../infrastructure/renderer/services/resume-parser.service';
import { ExtractionAgentService } from '../../../infrastructure/ai/extraction-agent/extraction-agent.service';
import { AnalysisAgentService } from '../../../infrastructure/ai/analysis-agent/analysis-agent.service';
import { UsersService } from '../../users/users.service';
import { ResumesService } from '../resumes.service';
import { AnalysisService } from '../analysis.service';

describe('ResumesService - listing', () => {
  let service: ResumesService;

  const candidateProfilesServiceMock = {
    getByUserId: jest.fn(),
    upsertByUserId: jest.fn(),
    getById: jest.fn(),
    updateMasterDataByUserId: jest.fn(),
  };

  const dynamoClientMock = {
    send: jest.fn(async (command: unknown) => {
      if (command instanceof QueryCommand) {
        const limit = command.input.Limit as number | undefined;
        return {
          Items: limit ? Array.from({ length: limit }, (_, index) => ({
            id: `resume-${index + 1}`,
            candidateId: 'candidate-1',
            data: {},
            createdAt: 1,
            updatedAt: 1,
          })) : [],
        };
      }

      return { Items: [] };
    }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    candidateProfilesServiceMock.getByUserId.mockResolvedValue({
      id: 'candidate-1',
      userId: 'user-1',
      masterData: {},
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResumesService,
        { provide: 'DYNAMO_CLIENT', useValue: dynamoClientMock },
        { provide: CandidateProfilesService, useValue: candidateProfilesServiceMock },
        { provide: OptimizationAgentService, useValue: { optimize: jest.fn() } },
        { provide: UsersService, useValue: { consumeCreditAtomic: jest.fn(), refundCredit: jest.fn(), checkAndMarkFreeCredit: jest.fn() } },
        { provide: ResumeParserService, useValue: { parseFromBuffer: jest.fn(), parseFromText: jest.fn() } },
        { provide: ExtractionAgentService, useValue: { extractFromDocumentText: jest.fn() } },
        { provide: AnalysisAgentService, useValue: { analyzeAlignment: jest.fn() } },
        { provide: AnalysisService, useValue: { create: jest.fn(), getByResumeId: jest.fn() } },
      ],
    }).compile();

    service = module.get<ResumesService>(ResumesService);
  });

  it('caps list limit to 50', async () => {
    const result = await service.findByUserId('user-1', 999);

    expect(dynamoClientMock.send).toHaveBeenCalledWith(
      expect.objectContaining({
        input: expect.objectContaining({
          Limit: 50,
        }),
      }),
    );
    expect(result).toHaveLength(50);
  });

  it('uses default limit 20 when omitted', async () => {
    const result = await service.findByUserId('user-1');

    expect(dynamoClientMock.send).toHaveBeenCalledWith(
      expect.objectContaining({
        input: expect.objectContaining({
          Limit: 20,
        }),
      }),
    );
    expect(result).toHaveLength(20);
  });
});
