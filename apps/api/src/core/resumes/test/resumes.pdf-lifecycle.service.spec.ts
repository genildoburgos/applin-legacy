import {
  GetCommand,
  PutCommand,
} from '@aws-sdk/lib-dynamodb';
import { Test, TestingModule } from '@nestjs/testing';
import { OptimizationAgentService } from '../../../infrastructure/ai/optimization-agent/optimization-agent.service';
import { ResumeParserService } from '../../../infrastructure/renderer/services/resume-parser.service';
import { ExtractionAgentService } from '../../../infrastructure/ai/extraction-agent/extraction-agent.service';
import { AnalysisAgentService } from '../../../infrastructure/ai/analysis-agent/analysis-agent.service';
import { S3Service } from '../../../infrastructure/aws/s3/s3.service';
import { CandidateProfilesService } from '../candidate-profiles.service';
import { ResumesService } from '../resumes.service';
import { AnalysisService } from '../analysis.service';

interface ResumeRecord {
  id: string;
  candidateId: string;
  plan: 'FREE' | 'PREMIUM';
  data: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
  contentVersion?: number;
  pdfKey?: string;
  pdfStatus?: 'not_generated' | 'ready' | 'stale' | 'failed';
  pdfTemplate?: string;
  pdfVersion?: string;
  pdfHash?: string;
  pdfGeneratedAt?: number;
  docxKey?: string;
  docxStatus?: 'not_generated' | 'ready' | 'stale' | 'failed';
  docxTemplate?: string;
  docxVersion?: string;
  docxHash?: string;
  docxGeneratedAt?: number;
}

describe('ResumesService - PDF lifecycle', () => {
  let service: ResumesService;

  const resumesTable = new Map<string, ResumeRecord>();

  const dynamoClientMock = {
    send: jest.fn(async (command: unknown) => {
      if (command instanceof GetCommand) {
        const id = String(command.input.Key?.id);
        return { Item: resumesTable.get(id) };
      }

      if (command instanceof PutCommand) {
        const item = command.input.Item as ResumeRecord;
        resumesTable.set(item.id, { ...item });
        return {};
      }

      return {};
    }),
  };

  const s3ServiceMock = {
    deleteFile: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    resumesTable.clear();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResumesService,
        { provide: 'DYNAMO_CLIENT', useValue: dynamoClientMock },
        {
          provide: CandidateProfilesService,
          useValue: {
            getByUserId: jest.fn(),
            upsertByUserId: jest.fn(),
            getById: jest.fn(),
            updateMasterDataByUserId: jest.fn(),
          },
        },
        { provide: OptimizationAgentService, useValue: { optimize: jest.fn() } },
        {
          provide: ResumeParserService,
          useValue: { parseFromBuffer: jest.fn(), parseFromText: jest.fn() },
        },
        {
          provide: ExtractionAgentService,
          useValue: { extractFromDocumentText: jest.fn() },
        },
        { provide: AnalysisAgentService, useValue: { analyzeAlignment: jest.fn() } },
        { provide: AnalysisService, useValue: { create: jest.fn(), getByResumeId: jest.fn() } },
        { provide: S3Service, useValue: s3ServiceMock },
      ],
    }).compile();

    service = module.get<ResumesService>(ResumesService);
  });

  it('invalidates existing PDF on update and bumps contentVersion', async () => {
    resumesTable.set('resume-1', {
      id: 'resume-1',
      candidateId: 'candidate-1',
      plan: 'PREMIUM',
      data: { summary: 'old' },
      contentVersion: 2,
      pdfKey: 'resumes/generated/candidate-1/resume-1/harvard/v2.pdf',
      pdfStatus: 'ready',
      pdfTemplate: 'harvard',
      pdfVersion: '2',
      pdfHash: 'pdf-hash-v2',
      pdfGeneratedAt: 1,
      docxKey: 'resumes/generated/candidate-1/resume-1/harvard/v2.docx',
      docxStatus: 'ready',
      docxTemplate: 'harvard',
      docxVersion: '2',
      docxHash: 'docx-hash-v2',
      docxGeneratedAt: 1,
      createdAt: 1,
      updatedAt: 1,
    });

    const result = await service.update('resume-1', {
      data: { summary: 'new' },
      targetLanguage: 'pt',
    });

    expect(result.contentVersion).toBe(3);
    expect(result.pdfStatus).toBe('stale');
    expect(result.pdfKey).toBeUndefined();
    expect(result.pdfTemplate).toBeUndefined();
    expect(result.pdfVersion).toBeUndefined();
    expect(result.pdfHash).toBeUndefined();
    expect(result.pdfGeneratedAt).toBeUndefined();
    expect(result.docxStatus).toBe('stale');
    expect(result.docxKey).toBeUndefined();
    expect(result.docxTemplate).toBeUndefined();
    expect(result.docxVersion).toBeUndefined();
    expect(result.docxHash).toBeUndefined();
    expect(result.docxGeneratedAt).toBeUndefined();
  });

  it('preserves persisted template_key when update payload omits template_key', async () => {
    resumesTable.set('resume-2', {
      id: 'resume-2',
      candidateId: 'candidate-2',
      plan: 'PREMIUM',
      data: {
        template_key: 'linkedin',
        summary: 'old',
      },
      contentVersion: 1,
      createdAt: 1,
      updatedAt: 1,
    });

    const result = await service.update('resume-2', {
      data: { summary: 'new summary' },
      targetLanguage: 'pt',
    });

    expect(result.data).toMatchObject({
      template_key: 'linkedin',
      summary: 'new summary',
    });
  });
});
