import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  DynamoDBDocumentClient,
  DeleteCommand,
  GetCommand,
  PutCommand,
  QueryCommand,
  TransactWriteCommand,
} from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import {
  finalizeResumeDataForPersistence,
  normalizeAtsResumeData,
} from '../../common/shared/resume-data-normalize';
import { OptimizationAgentService } from '../../infrastructure/ai/optimization-agent/optimization-agent.service';
import { CandidateProfilesService } from '../candidate-profiles/candidate-profiles.service';
import { UsersService } from '../users/users.service';
import { CreateResumeDto } from './dto/create-resume.dto';
import { GenerateResumeDto } from './dto/generate-resume.dto';
import { UpdateResumeDto } from './dto/update-resume.dto';
import { ResumeEntity, ResumePlan } from './entities/resume.entity';

interface CreateResumeInput extends CreateResumeDto {
  plan?: ResumePlan;
  hasApplinSeal?: boolean;
}

export interface GenerateAtsResumeResult {
  candidateId: string;
  resumeId: string;
  warnings: string[];
  legacyResumeDataUsed?: true;
}

@Injectable()
export class ResumesService {
  private readonly tableName = process.env.TABLE_RESUMES ?? 'applin-resumes';
  private readonly logger = new Logger(ResumesService.name);

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
    private readonly candidateProfilesService: CandidateProfilesService,
    private readonly optimizationAgent: OptimizationAgentService,
    private readonly usersService: UsersService,
  ) {}

  async create(dto: CreateResumeInput): Promise<ResumeEntity> {
    const now = Date.now();
    const targetLanguage = dto.targetLanguage ?? 'pt';
    const data = finalizeResumeDataForPersistence(
      normalizeAtsResumeData(dto.data as Record<string, unknown>),
      targetLanguage,
    );
    const item: ResumeEntity = {
      id: uuidv4(),
      candidateId: dto.candidateId,
      plan: dto.plan ?? 'PREMIUM',
      hasApplinSeal: dto.hasApplinSeal ?? false,
      data,
      jobDescription: dto.jobDescription,
      targetLanguage,
      createdAt: now,
      updatedAt: now,
    };

    await this.dynamoClient.send(
      new PutCommand({ TableName: this.tableName, Item: item }),
    );

    return item;
  }

  async createAtsResume(
    authUserId: string,
    dto: GenerateResumeDto,
    requestId?: string,
  ): Promise<GenerateAtsResumeResult> {
    const profile =
      dto.candidateId != null
        ? await this.candidateProfilesService.getById(dto.candidateId)
        : await this.candidateProfilesService.getByUserId(authUserId);

    if (!profile) {
      throw new NotFoundException('Candidate profile not found');
    }

    if (profile.userId !== authUserId) {
      throw new ForbiddenException(
        'Not allowed to generate resume for this candidate',
      );
    }

    const resumeDataRaw =
      dto.resumeData !== undefined ? dto.resumeData : profile.masterData;
    const resumeData = normalizeAtsResumeData(
      resumeDataRaw as Record<string, unknown>,
      { preferredLang: dto.targetLanguage },
    );

    const isEmptyMaster = (value: unknown): boolean => {
      if (value == null) {
        return true;
      }
      if (typeof value !== 'object' || Array.isArray(value)) {
        return true;
      }
      return Object.keys(value as object).length === 0;
    };

    if (isEmptyMaster(resumeDataRaw)) {
      throw new BadRequestException(
        'Não há dados de currículo (masterData). Envie o PDF em POST /candidate-profile/upload (com extração) ou preencha o perfil antes de otimizar.',
      );
    }

    const normalizedJobDescription = dto.jobDescription?.trim();
    if (!normalizedJobDescription) {
      throw new BadRequestException(
        'jobDescription é obrigatório para otimização ATS.',
      );
    }

    await this.usersService.consumeCreditAtomic(authUserId, {
      requestId,
      candidateId: profile.id,
    });

    let resumeId: string | undefined;

    try {
      const optimized = await this.optimizationAgent.optimize({
        candidateId: profile.id,
        jobDescription: normalizedJobDescription,
        resumeData: resumeData as Record<string, unknown>,
        targetLanguage: dto.targetLanguage,
      });

      const isWelcomeResume = await this.usersService.checkAndMarkFreeCredit(
        authUserId,
      );
      const resume = await this.create({
        candidateId: profile.id,
        data: optimized.resumeData as unknown as Record<string, unknown>,
        jobDescription: normalizedJobDescription,
        targetLanguage: dto.targetLanguage,
        plan: isWelcomeResume ? 'FREE' : 'PREMIUM',
        hasApplinSeal: isWelcomeResume,
      });
      resumeId = resume.id;

      return {
        candidateId: profile.id,
        resumeId: resume.id,
        warnings: optimized.warnings,
        ...(dto.resumeData !== undefined
          ? { legacyResumeDataUsed: true as const }
          : {}),
      };
    } catch (error: unknown) {
      try {
        await this.usersService.refundCredit(authUserId, {
          requestId,
          candidateId: profile.id,
          resumeId,
        });
      } catch (refundError: unknown) {
        this.logger.error(
          JSON.stringify({
            event: 'CREDIT_REFUND_FAILED',
            userId: authUserId,
            requestId,
            candidateId: profile.id,
            resumeId,
            reason:
              refundError instanceof Error
                ? refundError.message
                : 'unknown_refund_error',
          }),
        );
      }

      throw error;
    }
  }

  async findOne(id: string): Promise<ResumeEntity> {
    const result = await this.dynamoClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { id },
      }),
    );

    if (!result.Item) {
      throw new NotFoundException(`Resume with id "${id}" not found`);
    }

    return result.Item as ResumeEntity;
  }

  async findByCandidateId(candidateId: string): Promise<ResumeEntity[]> {
    const result = await this.dynamoClient.send(
      new QueryCommand({
        TableName: this.tableName,
        IndexName: 'CandidateIndex',
        KeyConditionExpression: 'candidateId = :candidateId',
        ExpressionAttributeValues: {
          ':candidateId': candidateId,
        },
        ScanIndexForward: false,
      }),
    );

    return (result.Items ?? []) as ResumeEntity[];
  }

  async update(id: string, dto: UpdateResumeDto): Promise<ResumeEntity> {
    const existing = await this.findOne(id);
    const targetLanguage =
      dto.targetLanguage ?? existing.targetLanguage ?? 'pt';
    const data =
      dto.data && Object.keys(dto.data).length > 0
        ? finalizeResumeDataForPersistence(
            normalizeAtsResumeData(dto.data as Record<string, unknown>),
            targetLanguage,
          )
        : existing.data;
    const item: ResumeEntity = {
      ...existing,
      data,
      jobDescription: dto.jobDescription ?? existing.jobDescription,
      targetLanguage,
      updatedAt: Date.now(),
    };

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: item,
      }),
    );

    return item;
  }

  async remove(id: string): Promise<void> {
    try {
      await this.dynamoClient.send(
        new DeleteCommand({
          TableName: this.tableName,
          Key: { id },
          ConditionExpression: 'attribute_exists(id)',
        }),
      );
    } catch (error: unknown) {
      const isConditionalFailure =
        typeof error === 'object' &&
        error !== null &&
        'name' in error &&
        (error as { name: string }).name === 'ConditionalCheckFailedException';

      if (isConditionalFailure) {
        throw new NotFoundException(`Resume with id "${id}" not found`);
      }

      throw error;
    }
  }

  async attachGeneratedPdf(
    id: string,
    pdfKey: string,
  ): Promise<ResumeEntity> {
    const existing = await this.findOne(id);
    const item: ResumeEntity = {
      ...existing,
      pdfKey,
      updatedAt: Date.now(),
    };

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: item,
      }),
    );

    return item;
  }

  async attachGeneratedPdfByCandidateId(
    candidateId: string,
    pdfKey: string,
  ): Promise<ResumeEntity> {
    const resumes = await this.findByCandidateId(candidateId);
    if (resumes.length === 0) {
      throw new NotFoundException(
        `No resume found for candidate "${candidateId}"`,
      );
    }

    return this.attachGeneratedPdf(resumes[0].id, pdfKey);
  }

  async unlockResume(resumeId: string, authUserId: string): Promise<ResumeEntity> {
    const resume = await this.findOne(resumeId);
    const profile = await this.candidateProfilesService.getById(resume.candidateId);

    if (!profile) {
      throw new NotFoundException('Candidate profile not found');
    }

    if (profile.userId !== authUserId) {
      throw new ForbiddenException('Not allowed to unlock this resume');
    }

    if (resume.plan === 'PREMIUM' && !resume.hasApplinSeal) {
      return resume;
    }

    const now = Date.now();
    const updatedResume: ResumeEntity = {
      ...resume,
      plan: 'PREMIUM',
      hasApplinSeal: false,
      updatedAt: now,
    };

    try {
      await this.dynamoClient.send(
        new TransactWriteCommand({
          TransactItems: [
            {
              Update: {
                TableName: process.env.TABLE_USERS ?? 'Users',
                Key: { id: authUserId },
                ConditionExpression:
                  'attribute_exists(id) AND attribute_exists(credits) AND credits >= :one',
                UpdateExpression: 'SET credits = credits - :one',
                ExpressionAttributeValues: {
                  ':one': 1,
                },
              },
            },
            {
              Update: {
                TableName: this.tableName,
                Key: { id: resumeId },
                ConditionExpression: 'attribute_exists(id)',
                UpdateExpression:
                  'SET #plan = :premium, hasApplinSeal = :sealOff, updatedAt = :updatedAt',
                ExpressionAttributeNames: {
                  '#plan': 'plan',
                },
                ExpressionAttributeValues: {
                  ':premium': 'PREMIUM',
                  ':sealOff': false,
                  ':updatedAt': now,
                },
              },
            },
          ],
        }),
      );
    } catch (error: unknown) {
      const isConditionError =
        typeof error === 'object' &&
        error !== null &&
        'name' in error &&
        (error as { name: string }).name === 'TransactionCanceledException';
      if (isConditionError) {
        throw new BadRequestException(
          'Saldo insuficiente de Applin Coins para desbloquear o currículo.',
        );
      }
      throw error;
    }

    return updatedResume;
  }
}
