import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  GetCommand,
  PutCommand,
  QueryCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { HttpException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { OptimizationAgentService } from '../../../infrastructure/ai/optimization-agent/optimization-agent.service';
import { ResumeParserService } from '../../../infrastructure/renderer/services/resume-parser.service';
import { ExtractionAgentService } from '../../../infrastructure/ai/extraction-agent/extraction-agent.service';
import { AnalysisAgentService } from '../../../infrastructure/ai/analysis-agent/analysis-agent.service';
import { S3Service } from '../../../infrastructure/aws/s3/s3.service';
import { CandidateProfilesService } from '../../candidate-profiles/candidate-profiles.service';
import {
  GenerateAtsResumeResult,
  ResumesService,
} from '../resumes.service';
import { AnalysisService } from '../analysis.service';
import { UsersService, UserRecord } from '../../users/users.service';
import { UserRole } from '../../users/entities/user-role.enum';
import { MailService } from '../../../infrastructure/mail/mail.service';

interface CandidateProfileRecord {
  id: string;
  userId: string;
  masterData?: Record<string, unknown>;
}

interface ResumeRecord {
  id: string;
  candidateId: string;
  data: Record<string, unknown>;
  jobDescription?: string;
  createdAt: number;
  updatedAt: number;
}

describe('Credits Integration', () => {
  let usersService: UsersService;
  let resumesService: ResumesService;

  const usersTable = new Map<string, UserRecord>();
  const resumesTable = new Map<string, ResumeRecord>();
  const candidateProfilesTable = new Map<string, CandidateProfileRecord>();

  const candidateProfilesServiceMock = {
    getById: jest.fn<Promise<CandidateProfileRecord | null>, [string]>(),
    getByUserId: jest.fn<Promise<CandidateProfileRecord | null>, [string]>(),
  };

  const optimizationAgentMock = {
    optimize: jest.fn(),
  };

  const resumeParserServiceMock = {
    parseFromBuffer: jest.fn(),
    parseFromText: jest.fn(),
  };

  const extractionAgentServiceMock = {
    extractFromDocumentText: jest.fn(),
  };

  const s3ServiceMock = {
    uploadFile: jest.fn(),
  };

  const dynamoClientMock = {
    send: jest.fn(async (command: unknown) => {
      if (command instanceof QueryCommand) {
        const input = command.input;
        if (input.TableName === 'Users' && input.IndexName === 'EmailIndex') {
          const email = input.ExpressionAttributeValues?.[':email'] as string;
          const found = Array.from(usersTable.values()).find(
            (user) => user.email === email,
          );
          return { Items: found ? [found] : [] };
        }
        return { Items: [] };
      }

      if (command instanceof GetCommand) {
        const input = command.input;
        if (input.TableName === 'Users') {
          return { Item: usersTable.get(String(input.Key?.id)) };
        }
        if (input.TableName === 'applin-resumes') {
          return { Item: resumesTable.get(String(input.Key?.id)) };
        }
        return { Item: undefined };
      }

      if (command instanceof PutCommand) {
        const input = command.input;
        if (input.TableName === 'Users') {
          const item = input.Item as UserRecord;
          usersTable.set(item.id, { ...item });
          return {};
        }
        if (input.TableName === 'applin-resumes') {
          const item = input.Item as ResumeRecord;
          resumesTable.set(item.id, { ...item });
          return {};
        }
        return {};
      }

      if (command instanceof UpdateCommand) {
        const input = command.input;
        if (input.TableName !== 'Users') {
          return {};
        }
        const userId = String(input.Key?.id);
        const existing = usersTable.get(userId);

        if (!existing) {
          throw new ConditionalCheckFailedException({
            $metadata: {},
            message: 'User not found',
          });
        }

        const expression = input.UpdateExpression ?? '';
        if (expression.includes('credits = credits - :one')) {
          const currentCredits = existing.credits ?? 0;
          if (currentCredits <= 0) {
            throw new ConditionalCheckFailedException({
              $metadata: {},
              message: 'Insufficient credits',
            });
          }
          const updatedCredits = currentCredits - 1;
          usersTable.set(userId, { ...existing, credits: updatedCredits });
          return {
            Attributes: {
              credits: updatedCredits,
            },
          };
        }

        if (expression.includes('credits = if_not_exists(credits, :zero) + :one')) {
          const currentCredits = existing.credits ?? 0;
          const updatedCredits = currentCredits + 1;
          usersTable.set(userId, { ...existing, credits: updatedCredits });
          return {
            Attributes: {
              credits: updatedCredits,
            },
          };
        }
      }

      return {};
    }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    usersTable.clear();
    resumesTable.clear();
    candidateProfilesTable.clear();

    candidateProfilesServiceMock.getById.mockImplementation(async (id: string) => {
      return candidateProfilesTable.get(id) ?? null;
    });
    candidateProfilesServiceMock.getByUserId.mockImplementation(
      async (userId: string) => {
        const found =
          Array.from(candidateProfilesTable.values()).find(
            (profile) => profile.userId === userId,
          ) ?? null;
        return found;
      },
    );

    optimizationAgentMock.optimize.mockResolvedValue({
      resumeData: { summary: 'optimized' },
      warnings: [],
      model: 'test-model',
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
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
          provide: ResumeParserService,
          useValue: resumeParserServiceMock,
        },
        {
          provide: ExtractionAgentService,
          useValue: extractionAgentServiceMock,
        },
        {
          provide: AnalysisAgentService,
          useValue: { analyzeAlignment: jest.fn().mockResolvedValue({ alignmentScore: 75, strengths: ['Good'], attentionPoints: ['Gap'], recommendations: ['Improve'] }) },
        },
        {
          provide: AnalysisService,
          useValue: { create: jest.fn().mockImplementation(async (e: unknown) => e), getByResumeId: jest.fn() },
        },
        {
          provide: S3Service,
          useValue: s3ServiceMock,
        },
        {
          provide: MailService,
          useValue: {
            sendMail: jest.fn().mockResolvedValue({ success: true }),
          },
        },
      ],
    }).compile();

    usersService = module.get<UsersService>(UsersService);
    resumesService = module.get<ResumesService>(ResumesService);
  });

  it('race condition: apenas uma geração em paralelo consome crédito unitário', async () => {
    usersTable.set('user-race', {
      id: 'user-race',
      nome: 'Race User',
      email: 'race@example.com',
      role: UserRole.USER,
      credits: 1,
    });
    candidateProfilesTable.set('candidate-race', {
      id: 'candidate-race',
      userId: 'user-race',
      masterData: { summary: 'base' },
    });

    const payload = {
      candidateId: 'candidate-race',
      jobDescription: 'Senior Backend',
      targetLanguage: 'pt' as const,
    };

    const [resultA, resultB] = await Promise.allSettled([
      resumesService.createAtsResume('user-race', payload),
      resumesService.createAtsResume('user-race', payload),
    ]);

    const fulfilled = [resultA, resultB].filter(
      (entry): entry is PromiseFulfilledResult<GenerateAtsResumeResult> =>
        entry.status === 'fulfilled',
    );
    const rejected = [resultA, resultB].filter(
      (entry): entry is PromiseRejectedResult => entry.status === 'rejected',
    );

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    expect((rejected[0].reason as HttpException).getStatus()).toBe(402);

    const rejectedResponse = (rejected[0].reason as HttpException).getResponse() as {
      code: string;
      message: string;
    };
    expect(rejectedResponse.code).toBe('INSUFFICIENT_CREDITS');
    expect(usersTable.get('user-race')?.credits).toBe(0);
    expect(resumesTable.size).toBe(1);
    expect(optimizationAgentMock.optimize).toHaveBeenCalledTimes(1);
  });

  it('refund: estorna crédito quando IA falha após consumo', async () => {
    usersTable.set('user-refund', {
      id: 'user-refund',
      nome: 'Refund User',
      email: 'refund@example.com',
      role: UserRole.USER,
      credits: 1,
    });
    candidateProfilesTable.set('candidate-refund', {
      id: 'candidate-refund',
      userId: 'user-refund',
      masterData: { summary: 'base' },
    });
    optimizationAgentMock.optimize.mockRejectedValueOnce(
      new Error('Gemini unavailable'),
    );

    const refundSpy = jest.spyOn(usersService, 'refundCredit');

    await expect(
      resumesService.createAtsResume('user-refund', {
        candidateId: 'candidate-refund',
        jobDescription: 'Node.js role',
        targetLanguage: 'pt',
      }),
    ).rejects.toThrow('Gemini unavailable');

    expect(refundSpy).toHaveBeenCalledTimes(1);
    expect(usersTable.get('user-refund')?.credits).toBe(1);
    expect(resumesTable.size).toBe(0);
  });

  it('saldo insuficiente: retorna 402 com código INSUFFICIENT_CREDITS', async () => {
    usersTable.set('user-zero', {
      id: 'user-zero',
      nome: 'No Credit User',
      email: 'zero@example.com',
      role: UserRole.USER,
      credits: 0,
    });
    candidateProfilesTable.set('candidate-zero', {
      id: 'candidate-zero',
      userId: 'user-zero',
      masterData: { summary: 'base' },
    });

    await expect(
      resumesService.createAtsResume('user-zero', {
        candidateId: 'candidate-zero',
        jobDescription: 'Backend role',
        targetLanguage: 'pt',
      }),
    ).rejects.toMatchObject({
      status: 402,
      response: {
        code: 'INSUFFICIENT_CREDITS',
      },
    });

    expect(optimizationAgentMock.optimize).not.toHaveBeenCalled();
    expect(resumesTable.size).toBe(0);
  });

  it('bônus Google: novo usuário nasce com 1 crédito; existente mantém saldo', async () => {
    const created = await usersService.findOrCreateByGoogleProfile({
      email: 'google-new@example.com',
      googleId: 'google-001',
      nome: 'Google New',
      avatarUrl: 'https://avatar/new.png',
    });

    expect(created.credits).toBe(1);
    expect(usersTable.get(created.id)?.credits).toBe(1);

    usersTable.set('user-existing-google', {
      id: 'user-existing-google',
      nome: 'Google Existing',
      email: 'google-existing@example.com',
      googleId: 'google-legacy',
      role: UserRole.USER,
      credits: 5,
    });

    const updated = await usersService.findOrCreateByGoogleProfile({
      email: 'google-existing@example.com',
      googleId: 'google-new-id',
      nome: 'Google Existing Updated Name',
      avatarUrl: 'https://avatar/existing.png',
    });

    expect(updated.id).toBe('user-existing-google');
    expect(updated.credits).toBe(5);
    expect(usersTable.get('user-existing-google')?.credits).toBe(5);
  });
});
