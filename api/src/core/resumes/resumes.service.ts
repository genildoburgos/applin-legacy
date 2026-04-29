import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import {
  DynamoDBDocumentClient,
  DeleteCommand,
  GetCommand,
  PutCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import {
  finalizeResumeDataForPersistence,
  normalizeAtsResumeData,
} from '../../common/shared/resume-data-normalize';
import { OptimizationAgentService } from '../../infrastructure/ai/optimization-agent/optimization-agent.service';
import { S3Service } from '../../infrastructure/aws/s3/s3.service';
import { ResumeParserService } from '../../infrastructure/renderer/services/resume-parser.service';
import type { ResumeTemplateId } from '../../infrastructure/renderer/types/pdf-renderer.types';
import { ExtractionAgentService } from '../../infrastructure/ai/extraction-agent/extraction-agent.service';
import { CandidateProfilesService } from '../candidate-profiles/candidate-profiles.service';
import { UsersService } from '../users/users.service';
import { CreateResumeDto } from './dto/create-resume.dto';
import { GenerateResumeDto } from './dto/generate-resume.dto';
import { UpdateResumeDto } from './dto/update-resume.dto';
import { ResumeEntity, ResumePlan } from './entities/resume.entity';
import {
  normalizeAccountPlan,
  normalizeTemplateForAccountPlan,
} from './resume-template-plan-policy';

interface CreateResumeInput extends CreateResumeDto {
  candidateId: string;
  plan?: ResumePlan;
}

interface AttachGeneratedPdfInput {
  pdfKey: string;
  templateId: ResumeTemplateId;
  version: string;
  pdfHash?: string;
}

export interface GenerateAtsResumeResult {
  candidateId: string;
  resumeId: string;
  warnings: string[];
  legacyResumeDataUsed?: true;
}

@Injectable()
export class ResumesService {
  private static readonly DEFAULT_MAX_DOCUMENT_TEXT_LENGTH = 10000;
  private readonly tableName = process.env.TABLE_RESUMES ?? 'applin-resumes';
  private readonly logger = new Logger(ResumesService.name);
  private readonly maxDocumentTextLength = this.resolveMaxDocumentTextLength();

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
    private readonly candidateProfilesService: CandidateProfilesService,
    private readonly optimizationAgent: OptimizationAgentService,
    private readonly usersService: UsersService,
    private readonly resumeParserService: ResumeParserService,
    private readonly extractionAgent: ExtractionAgentService,
    @Optional() private readonly s3Service?: S3Service,
  ) { }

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
      data,
      jobDescription: dto.jobDescription,
      targetLanguage,
      contentVersion: 1,
      pdfStatus: 'not_generated',
      createdAt: now,
      updatedAt: now,
    };

    await this.dynamoClient.send(
      new PutCommand({ TableName: this.tableName, Item: item }),
    );

    return item;
  }

  async createForAuthenticatedUser(
    authUserId: string,
    dto: CreateResumeDto,
  ): Promise<ResumeEntity> {
    let profile = await this.candidateProfilesService.getByUserId(authUserId);
    if (!profile) {
      profile = await this.candidateProfilesService.upsertByUserId(authUserId, {});
    }

    if (!profile) {
      throw new NotFoundException('Não foi possível criar perfil do candidato.');
    }

    return this.create({
      candidateId: profile.id,
      data: dto.data,
      jobDescription: dto.jobDescription,
      targetLanguage: dto.targetLanguage,
    });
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
        'Não há dados de currículo (masterData). Envie o currículo em POST /resumes/generate-from-file ou preencha o perfil antes de otimizar.',
      );
    }

    const normalizedJobDescription = dto.jobDescription?.trim();
    if (!normalizedJobDescription) {
      throw new BadRequestException(
        'jobDescription é obrigatório para otimização ATS.',
      );
    }

    const user = await this.usersService.findOneById(authUserId);
    const accountPlan = normalizeAccountPlan(user?.accountPlan);

    let enforcedLanguage: 'pt' | 'en' | 'es' = dto.targetLanguage;
    let gerar_melhoria = false;
    let gerar_ats_score = false;
    let enforcedResumePlan: ResumePlan = 'PREMIUM';

    if (accountPlan === 'FREE') {
      enforcedResumePlan = 'FREE';
    } else if (accountPlan === 'ELITE') {
      gerar_melhoria = true;
      gerar_ats_score = true;
    }

    const resumeData = normalizeAtsResumeData(
      resumeDataRaw as Record<string, unknown>,
      { preferredLang: enforcedLanguage },
    );

    const currentTemplate =
      typeof (resumeData as Record<string, unknown>)['template_key'] === 'string'
        ? String((resumeData as Record<string, unknown>)['template_key'])
        : undefined;
    (resumeData as Record<string, unknown>).template_key =
      normalizeTemplateForAccountPlan(accountPlan, currentTemplate);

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
        targetLanguage: enforcedLanguage,
        gerar_melhoria,
        gerar_ats_score,
      });

      const resume = await this.create({
        candidateId: profile.id,
        data: optimized.resumeData as unknown as Record<string, unknown>,
        jobDescription: normalizedJobDescription,
        targetLanguage: enforcedLanguage,
        plan: enforcedResumePlan,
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

  async findByUserId(authUserId: string, limit?: number): Promise<ResumeEntity[]> {
    const profile = await this.candidateProfilesService.getByUserId(authUserId);
    if (!profile) {
      return [];
    }

    const safeLimit = Math.min(Math.max(limit ?? 20, 1), 50);

    const result = await this.dynamoClient.send(
      new QueryCommand({
        TableName: this.tableName,
        IndexName: 'CandidateIndex',
        KeyConditionExpression: 'candidateId = :candidateId',
        ExpressionAttributeValues: {
          ':candidateId': profile.id,
        },
        ScanIndexForward: false,
        Limit: safeLimit,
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
    const { pdfKey, pdfUrl, pdfTemplate, pdfVersion, pdfGeneratedAt, ...rest } =
      existing;
    const item: ResumeEntity = {
      ...rest,
      data,
      jobDescription: dto.jobDescription ?? existing.jobDescription,
      targetLanguage,
      contentVersion: this.resolveContentVersion(existing) + 1,
      pdfStatus: pdfKey ? 'stale' : 'not_generated',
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
    const existing = await this.findOne(id);

    if (existing.pdfKey && this.s3Service) {
      await this.s3Service.deleteFile(existing.pdfKey);
    }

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

  async getGeneratedPdfDownloadUrl(
    userId: string,
    resumeId: string,
    expiresInSeconds?: number,
  ): Promise<{ url: string }> {
    const resume = await this.findOne(resumeId);
    const isReady =
      (resume.pdfStatus === 'ready' || resume.pdfStatus == null) &&
      Boolean(resume.pdfKey);
    if (!isReady || !resume.pdfKey) {
      throw new NotFoundException(`Generated file not ready for resume "${resumeId}"`);
    }

    const profile = await this.candidateProfilesService.getById(resume.candidateId);
    if (!profile) {
      throw new NotFoundException('Candidate profile not found');
    }

    if (profile.userId !== userId) {
      throw new ForbiddenException('Not allowed to access this file');
    }

    if (!this.s3Service) {
      throw new InternalServerErrorException('Storage service unavailable');
    }

    const url = await this.s3Service.getPresignedDownloadUrl(
      resume.pdfKey,
      expiresInSeconds,
    );

    return { url };
  }

  async attachGeneratedPdf(
    id: string,
    payload: AttachGeneratedPdfInput,
  ): Promise<ResumeEntity> {
    const existing = await this.findOne(id);
    const item: ResumeEntity = {
      ...existing,
      pdfKey: payload.pdfKey,
      pdfStatus: 'ready',
      pdfTemplate: payload.templateId,
      pdfVersion: payload.version,
      pdfHash: payload.pdfHash,
      pdfGeneratedAt: Date.now(),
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
    payload: AttachGeneratedPdfInput,
  ): Promise<ResumeEntity> {
    const resumes = await this.findByCandidateId(candidateId);
    if (resumes.length === 0) {
      throw new NotFoundException(
        `No resume found for candidate "${candidateId}"`,
      );
    }

    return this.attachGeneratedPdf(resumes[0].id, payload);
  }

  async markPdfGenerationFailed(id: string): Promise<void> {
    const existing = await this.findOne(id);
    const item: ResumeEntity = {
      ...existing,
      pdfStatus: 'failed',
      updatedAt: Date.now(),
    };

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: item,
      }),
    );
  }

  async generateResumeFromFileOrText(
    authUserId: string,
    fileBuffer: Buffer | undefined,
    mimeType: string | undefined,
    rawText: string | undefined,
    jobDescription: string,
    targetLanguage: 'pt' | 'en' | 'es',
    requestId?: string,
  ): Promise<GenerateAtsResumeResult> {
    const normalizedRawText = rawText?.trim();

    if (!fileBuffer && !normalizedRawText) {
      throw new BadRequestException(
        'Forneça arquivo (PDF/DOCX) ou texto (rawText).',
      );
    }

    if (
      normalizedRawText &&
      normalizedRawText.length > this.maxDocumentTextLength
    ) {
      throw new BadRequestException(
        'The provided document is too large to process.',
      );
    }

    if (!jobDescription?.trim()) {
      throw new BadRequestException(
        'jobDescription é obrigatório para otimização ATS.',
      );
    }

    let profile = await this.candidateProfilesService.getByUserId(authUserId);
    if (!profile) {
      profile = await this.candidateProfilesService.upsertByUserId(authUserId, {});
    }

    if (!profile) {
      throw new NotFoundException('Não foi possível criar perfil do candidato.');
    }

    await this.usersService.consumeCreditAtomic(authUserId, {
      requestId,
      candidateId: profile.id,
    });

    let documentText: string;
    let resumeId: string | undefined;
    try {
      try {
        if (fileBuffer && mimeType) {
          documentText = await this.resumeParserService.parseFromBuffer(
            fileBuffer,
            mimeType,
          );
        } else if (normalizedRawText) {
          documentText = this.resumeParserService.parseFromText(normalizedRawText);
        } else {
          throw new BadRequestException('Nenhum arquivo ou texto fornecido.');
        }
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Erro ao processar documento';
        throw new BadRequestException(`Falha ao extrair texto: ${msg}`);
      }

      const normalizedDocumentText = documentText.trim();
      if (!normalizedDocumentText) {
        throw new BadRequestException('Falha ao extrair texto: documento vazio.');
      }

      if (normalizedDocumentText.length > this.maxDocumentTextLength) {
        throw new BadRequestException(
          'The provided document is too large to process.',
        );
      }

      let extractedResumeData: Record<string, unknown>;
      try {
        const extracted = await this.extractionAgent.extractFromDocumentText({
          candidateId: profile.id,
          sourcePdfKey: '',
          documentText: normalizedDocumentText,
        });
        extractedResumeData =
          extracted.resumeData as unknown as Record<string, unknown>;
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Erro na extração IA';
        throw new BadRequestException(`Falha na extração: ${msg}`);
      }

      const user = await this.usersService.findOneById(authUserId);
      const accountPlan = normalizeAccountPlan(user?.accountPlan);

      let enforcedLanguage: 'pt' | 'en' | 'es' = targetLanguage;
      let gerar_melhoria = false;
      let gerar_ats_score = false;
      let enforcedResumePlan: ResumePlan = 'PREMIUM';

      if (accountPlan === 'FREE') {
        enforcedResumePlan = 'FREE';
      } else if (accountPlan === 'ELITE') {
        gerar_melhoria = true;
        gerar_ats_score = true;
      }

      const resumeData = normalizeAtsResumeData(
        extractedResumeData,
        { preferredLang: enforcedLanguage },
      );

      const currentTemplate =
        typeof (resumeData as Record<string, unknown>)['template_key'] === 'string'
          ? String((resumeData as Record<string, unknown>)['template_key'])
          : undefined;
      (resumeData as Record<string, unknown>).template_key =
        normalizeTemplateForAccountPlan(accountPlan, currentTemplate);


      const optimized = await this.optimizationAgent.optimize({
        candidateId: profile.id,
        jobDescription: jobDescription.trim(),
        resumeData: resumeData as Record<string, unknown>,
        targetLanguage: enforcedLanguage,
        gerar_melhoria,
        gerar_ats_score,
      });

      const resume = await this.create({
        candidateId: profile.id,
        data: optimized.resumeData as unknown as Record<string, unknown>,
        jobDescription: jobDescription.trim(),
        targetLanguage: enforcedLanguage,
        plan: enforcedResumePlan,
      });
      resumeId = resume.id;
      const warnings = [...optimized.warnings];

      try {
        await this.candidateProfilesService.updateMasterDataByUserId(
          authUserId,
          extractedResumeData,
        );
      } catch (error: unknown) {
        this.logger.error(
          JSON.stringify({
            event: 'PROFILE_UPDATE_FAILED_POST_GENERATION',
            userId: authUserId,
            candidateId: profile.id,
            resumeId,
            reason: error instanceof Error ? error.message : 'unknown_error',
          }),
        );
        warnings.push('Candidate profile masterData sync failed after generation.');
      }

      return {
        candidateId: profile.id,
        resumeId: resume.id,
        warnings,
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
            event: 'CREDIT_REFUND_FAILED_IN_FILE_GENERATION',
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

  private resolveMaxDocumentTextLength(): number {
    const raw = Number(process.env.RESUME_MAX_TEXT_LENGTH ?? '');
    if (!Number.isFinite(raw) || raw <= 0) {
      return ResumesService.DEFAULT_MAX_DOCUMENT_TEXT_LENGTH;
    }

    return Math.floor(raw);
  }

  private resolveContentVersion(resume: ResumeEntity): number {
    if (
      typeof resume.contentVersion === 'number' &&
      Number.isFinite(resume.contentVersion) &&
      resume.contentVersion > 0
    ) {
      return Math.floor(resume.contentVersion);
    }

    return 1;
  }

}
