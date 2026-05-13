import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { OptimizationAgentService } from '../../../infrastructure/ai/optimization-agent/optimization-agent.service';
import {
  ResumeParseException,
  ResumeParserService,
} from '../../../infrastructure/renderer/services/resume-parser.service';
import { ExtractionAgentService } from '../../../infrastructure/ai/extraction-agent/extraction-agent.service';
import { AnalysisAgentService } from '../../../infrastructure/ai/analysis-agent/analysis-agent.service';
import { CandidateProfilesService } from '../../candidate-profiles/candidate-profiles.service';
import { UsersService } from '../../users/users.service';
import { ResumesService } from '../resumes.service';
import { AnalysisService } from '../analysis.service';
import { RESUME_PARSE_USER_ACTIONABLE_MESSAGE } from '../resume-validation.constants';

interface ResumeRecord {
  id: string;
  candidateId: string;
  data: Record<string, unknown>;
  jobDescription?: string;
  targetLanguage?: 'pt' | 'en' | 'es';
  createdAt: number;
  updatedAt: number;
}

describe('ResumesService - generateResumeFromFileOrText', () => {
  let service: ResumesService;
  const previousMaxTextLength = process.env.RESUME_MAX_TEXT_LENGTH;

  const resumesTable = new Map<string, ResumeRecord>();

  const candidateProfilesServiceMock = {
    getByUserId: jest.fn(),
    upsertByUserId: jest.fn(),
    updateMasterDataByUserId: jest.fn(),
  };

  const optimizationAgentMock = {
    optimize: jest.fn(),
  };

  const usersServiceMock = {
    consumeCreditAtomic: jest.fn(),
    refundCredit: jest.fn(),
    checkAndMarkFreeCredit: jest.fn(),
    findOneById: jest.fn(),
  };

  const resumeParserServiceMock = {
    parseFromBuffer: jest.fn(),
    parseFromText: jest.fn(),
  };

  const extractionAgentMock = {
    extractFromDocumentText: jest.fn(),
  };

  const analysisAgentMock = {
    analyzeAlignment: jest.fn(),
  };

  const analysisServiceMock = {
    create: jest.fn(),
    getByResumeId: jest.fn(),
  };

  const dynamoClientMock = {
    send: jest.fn(async (command: unknown) => {
      if (command instanceof PutCommand) {
        const item = command.input.Item as ResumeRecord;
        resumesTable.set(item.id, { ...item });
        return {};
      }

      if (command instanceof GetCommand) {
        const id = String(command.input.Key?.id);
        return { Item: resumesTable.get(id) };
      }

      return {};
    }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    resumesTable.clear();
    process.env.RESUME_MAX_TEXT_LENGTH = '10000';

    candidateProfilesServiceMock.getByUserId.mockResolvedValue({
      id: 'candidate-1',
      userId: 'user-1',
      masterData: { summary: 'base' },
    });
    candidateProfilesServiceMock.updateMasterDataByUserId.mockResolvedValue(undefined);

    resumeParserServiceMock.parseFromBuffer.mockResolvedValue('parsed-file-text');
    resumeParserServiceMock.parseFromText.mockReturnValue('parsed-raw-text');

    extractionAgentMock.extractFromDocumentText.mockResolvedValue({
      resumeData: { summary: 'extracted' },
      warnings: [],
      model: 'test-model',
    });

    optimizationAgentMock.optimize.mockResolvedValue({
      resumeData: { summary: 'optimized' },
      warnings: ['w1'],
      model: 'test-model',
    });

    usersServiceMock.consumeCreditAtomic.mockResolvedValue(undefined);
    usersServiceMock.refundCredit.mockResolvedValue(undefined);
    usersServiceMock.checkAndMarkFreeCredit.mockResolvedValue(false);
    usersServiceMock.findOneById.mockResolvedValue({
      id: 'user-1',
      nome: 'User',
      email: 'user@example.com',
      accountPlan: 'FREE',
    });

    analysisAgentMock.analyzeAlignment.mockResolvedValue({
      alignmentScore: 75,
      strengths: ['Good match'],
      attentionPoints: ['Missing skill'],
      recommendations: ['Add certification'],
    });
    analysisServiceMock.create.mockImplementation(async (entity: unknown) => entity);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResumesService,
        {
          provide: 'DYNAMO_CLIENT',
          useValue: dynamoClientMock,
        },
        {
          provide: CandidateProfilesService,
          useValue: candidateProfilesServiceMock,
        },
        {
          provide: OptimizationAgentService,
          useValue: optimizationAgentMock,
        },
        {
          provide: UsersService,
          useValue: usersServiceMock,
        },
        {
          provide: ResumeParserService,
          useValue: resumeParserServiceMock,
        },
        {
          provide: ExtractionAgentService,
          useValue: extractionAgentMock,
        },
        {
          provide: AnalysisAgentService,
          useValue: analysisAgentMock,
        },
        {
          provide: AnalysisService,
          useValue: analysisServiceMock,
        },
      ],
    }).compile();

    service = module.get<ResumesService>(ResumesService);
  });

  afterAll(() => {
    if (previousMaxTextLength == null) {
      delete process.env.RESUME_MAX_TEXT_LENGTH;
      return;
    }
    process.env.RESUME_MAX_TEXT_LENGTH = previousMaxTextLength;
  });

  it('throws BadRequestException when neither file nor rawText is provided', async () => {
    await expect(
      service.generateResumeFromFileOrText(
        'user-1',
        undefined,
        undefined,
        undefined,
        'Backend role',
        'pt',
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('creates candidate profile when absent and processes rawText flow', async () => {
    candidateProfilesServiceMock.getByUserId
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
        id: 'candidate-1',
        userId: 'user-1',
        masterData: { summary: 'extracted' },
      });

    candidateProfilesServiceMock.upsertByUserId.mockResolvedValue({
      id: 'candidate-1',
      userId: 'user-1',
      masterData: {},
    });

    const result = await service.generateResumeFromFileOrText(
      'user-1',
      undefined,
      undefined,
      'raw profile text',
      '  Senior Backend  ',
      'pt',
      'req-1',
    );

    expect(candidateProfilesServiceMock.upsertByUserId).toHaveBeenCalledWith('user-1', {});
    expect(resumeParserServiceMock.parseFromText).toHaveBeenCalledWith('raw profile text');
    expect(usersServiceMock.consumeCreditAtomic).toHaveBeenCalledWith('user-1', {
      requestId: 'req-1',
      candidateId: 'candidate-1',
    });
    expect(usersServiceMock.consumeCreditAtomic.mock.invocationCallOrder[0]).toBeLessThan(
      extractionAgentMock.extractFromDocumentText.mock.invocationCallOrder[0],
    );
    expect(result.candidateId).toBe('candidate-1');
    expect(result.resumeId).toBeDefined();
    expect(result.warnings).toEqual(['w1']);
  });

  it('uses parseFromBuffer when file input is provided', async () => {
    const fileBuffer = Buffer.from('pdf-bytes');

    const result = await service.generateResumeFromFileOrText(
      'user-1',
      fileBuffer,
      'application/pdf',
      undefined,
      'Backend role',
      'en',
      'req-file',
    );

    expect(resumeParserServiceMock.parseFromBuffer).toHaveBeenCalledWith(
      fileBuffer,
      'application/pdf',
    );
    expect(resumeParserServiceMock.parseFromText).not.toHaveBeenCalled();
    expect(result.resumeId).toBeDefined();
  });

  it('refunds credit when file parsing fails and returns actionable message', async () => {
    resumeParserServiceMock.parseFromBuffer.mockRejectedValueOnce(
      new ResumeParseException('pdf_corrupted', 'PDF corrompido ou incompleto.'),
    );

    const request = service.generateResumeFromFileOrText(
      'user-1',
      Buffer.from('pdf-bytes'),
      'application/pdf',
      undefined,
      'Backend role',
      'pt',
    );

    await expect(request).rejects.toThrow(BadRequestException);
    await expect(request).rejects.toThrow(RESUME_PARSE_USER_ACTIONABLE_MESSAGE);

    expect(usersServiceMock.consumeCreditAtomic).toHaveBeenCalledTimes(1);
    expect(usersServiceMock.refundCredit).toHaveBeenCalledWith('user-1', {
      requestId: undefined,
      candidateId: 'candidate-1',
      resumeId: undefined,
    });
  });

  it('refunds credit when raw text parsing fails after pre-charge', async () => {
    resumeParserServiceMock.parseFromText.mockImplementation(() => {
      throw new Error('invalid text');
    });

    await expect(
      service.generateResumeFromFileOrText(
        'user-1',
        undefined,
        undefined,
        'raw text',
        'Backend role',
        'pt',
      ),
    ).rejects.toThrow(InternalServerErrorException);

    expect(usersServiceMock.consumeCreditAtomic).toHaveBeenCalledTimes(1);
    expect(usersServiceMock.refundCredit).toHaveBeenCalledWith('user-1', {
      requestId: undefined,
      candidateId: 'candidate-1',
      resumeId: undefined,
    });
  });

  it('refunds credit when optimization fails after consumption', async () => {
    optimizationAgentMock.optimize.mockRejectedValueOnce(
      new Error('optimizer unavailable'),
    );

    await expect(
      service.generateResumeFromFileOrText(
        'user-1',
        undefined,
        undefined,
        'raw text',
        'Backend role',
        'pt',
        'req-refund',
      ),
    ).rejects.toThrow('optimizer unavailable');

    expect(usersServiceMock.consumeCreditAtomic).toHaveBeenCalledTimes(1);
    expect(usersServiceMock.refundCredit).toHaveBeenCalledWith('user-1', {
      requestId: 'req-refund',
      candidateId: 'candidate-1',
      resumeId: undefined,
    });
  });

  it('fails when extraction agent throws and refunds pre-charged credit', async () => {
    extractionAgentMock.extractFromDocumentText.mockRejectedValueOnce(
      new Error('extract failed'),
    );

    await expect(
      service.generateResumeFromFileOrText(
        'user-1',
        undefined,
        undefined,
        'raw text',
        'Backend role',
        'pt',
      ),
    ).rejects.toThrow(InternalServerErrorException);

    expect(usersServiceMock.consumeCreditAtomic).toHaveBeenCalledTimes(1);
    expect(usersServiceMock.refundCredit).toHaveBeenCalledWith('user-1', {
      requestId: undefined,
      candidateId: 'candidate-1',
      resumeId: undefined,
    });
  });

  it('rejects oversized rawText before consuming credit', async () => {
    await expect(
      service.generateResumeFromFileOrText(
        'user-1',
        undefined,
        undefined,
        'x'.repeat(10001),
        'Backend role',
        'pt',
      ),
    ).rejects.toThrow(BadRequestException);

    expect(usersServiceMock.consumeCreditAtomic).not.toHaveBeenCalled();
    expect(extractionAgentMock.extractFromDocumentText).not.toHaveBeenCalled();
  });

  it('rejects oversized extracted document text before IA extraction', async () => {
    resumeParserServiceMock.parseFromBuffer.mockResolvedValueOnce('x'.repeat(10001));

    await expect(
      service.generateResumeFromFileOrText(
        'user-1',
        Buffer.from('pdf-bytes'),
        'application/pdf',
        undefined,
        'Backend role',
        'pt',
      ),
    ).rejects.toThrow(BadRequestException);

    expect(usersServiceMock.consumeCreditAtomic).toHaveBeenCalledTimes(1);
    expect(usersServiceMock.refundCredit).toHaveBeenCalledTimes(1);
    expect(extractionAgentMock.extractFromDocumentText).not.toHaveBeenCalled();
  });
});
