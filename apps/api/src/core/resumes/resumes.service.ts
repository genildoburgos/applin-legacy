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
import * as crypto from 'crypto';
import {
  DynamoDBDocumentClient,
  DeleteCommand,
  GetCommand,
  PutCommand,
  QueryCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import {
  finalizeResumeDataForPersistence,
  normalizeAtsResumeData,
} from '../../common/shared/resume-data-normalize';
import { OptimizationAgentService } from '../../infrastructure/ai/optimization-agent/optimization-agent.service';
import { AnalysisAgentService } from '../../infrastructure/ai/analysis-agent/analysis-agent.service';
import { S3Service } from '../../infrastructure/aws/s3/s3.service';
import {
  ResumeParseException,
  ResumeParserService,
  type ResumeParseFailureType,
} from '../../infrastructure/renderer/services/resume-parser.service';
import type { ResumeTemplateId } from '../../infrastructure/renderer/types/pdf-renderer.types';
import { ExtractionAgentService } from '../../infrastructure/ai/extraction-agent/extraction-agent.service';
import { CandidateProfilesService } from '../candidate-profiles/candidate-profiles.service';
import { UsersService } from '../users/users.service';
import { CreateResumeDto } from './dto/create-resume.dto';
import { GenerateResumeDto } from './dto/generate-resume.dto';
import { UpdateResumeDto } from './dto/update-resume.dto';
import { ResumeEntity, ResumePlan } from './entities/resume.entity';
import { ResumeAnalysisEntity } from './entities/resume-analysis.entity';
import { AnalysisService } from './analysis.service';
import { RESUME_PARSE_USER_ACTIONABLE_MESSAGE } from './resume-validation.constants';
import { OperationalEventsService } from '../../common/operational-events/operational-events.service';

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
  analysis?: ResumeAnalysisEntity | null;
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
    private readonly analysisAgent: AnalysisAgentService,
    private readonly analysisService: AnalysisService,
    @Optional()
    private readonly operationalEventsService?: OperationalEventsService,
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

    const enforcedLanguage: 'pt' | 'en' | 'es' = dto.targetLanguage;
    // TODO(post-MVP): reativar gerar_melhoria/gerar_ats_score com policy por plano.
    const enforcedResumePlan: ResumePlan = 'PREMIUM';

    this.emitOperationalEvent({
      event: 'RESUME_GENERATION_STARTED',
      level: 'info',
      message: 'Resume generation started',
      requestId,
    });

    const resumeData = normalizeAtsResumeData(
      resumeDataRaw as Record<string, unknown>,
      { preferredLang: enforcedLanguage },
    );

    // Remove restrição de template por plano
    const currentTemplate =
      typeof (resumeData as Record<string, unknown>)['template_key'] === 'string'
        ? String((resumeData as Record<string, unknown>)['template_key'])
        : 'modern';
    (resumeData as Record<string, unknown>).template_key = currentTemplate;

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
      });

      const factualWarnings = this.collectFactualWarnings(
        resumeData as Record<string, unknown>,
        optimized.resumeData as unknown as Record<string, unknown>,
      );

      const resume = await this.create({
        candidateId: profile.id,
        data: optimized.resumeData as unknown as Record<string, unknown>,
        jobDescription: normalizedJobDescription,
        targetLanguage: enforcedLanguage,
        plan: enforcedResumePlan,
      });
      resumeId = resume.id;

      this.logger.log(
        JSON.stringify({
          event: 'RESUME_GENERATION_STEP',
          step: 'resume_persisted',
          candidateId: profile.id,
          requestId,
          resumeId,
        }),
      );

      this.logger.log(
        JSON.stringify({
          event: 'RESUME_GENERATION_STEP',
          step: 'resume_optimized',
          candidateId: profile.id,
          requestId,
          resumeId,
          factualWarnings,
        }),
      );

      if (process.env.RESUME_GENERATION_DEBUG === 'true') {
        const optimizedSummary = optimized.resumeData.summary;
        this.logger.debug(
          JSON.stringify({
            event: 'RESUME_GENERATION_DEBUG',
            candidateId: profile.id,
            operation: 'createAtsResume',
            optimizedDataSize: JSON.stringify(optimized.resumeData).length,
            optimizedSummaryPreview:
              typeof optimizedSummary === 'string'
                ? optimizedSummary.slice(0, 180)
                : '',
          }),
        );
      }

      // Generate analysis (non-fatal)
      let analysis: ResumeAnalysisEntity | null = null;
      try {
        const analysisResult = await this.analysisAgent.analyzeAlignment({
          jobDescription: normalizedJobDescription,
          baseResumeData: resumeDataRaw as Record<string, unknown>,
          resumeData: optimized.resumeData as unknown as Record<string, unknown>,
          targetLanguage: enforcedLanguage,
          candidateId: profile.id,
        });

        analysis = await this.analysisService.create({
          id: uuidv4(),
          resumeId: resume.id,
          candidateId: profile.id,
          alignmentScore: analysisResult.alignmentScore,
          improvements: analysisResult.improvements,
          strengths: analysisResult.strengths,
          attentionPoints: analysisResult.attentionPoints,
          recommendations: analysisResult.recommendations,
          language: enforcedLanguage,
          template: currentTemplate,
          creditsUsed: 1,
          createdAt: Date.now(),
        });

        // Denormalize alignmentScore into resume entity for list display
        await this.dynamoClient.send(
          new UpdateCommand({
            TableName: this.tableName,
            Key: { id: resume.id },
            UpdateExpression: 'SET alignmentScore = :score',
            ExpressionAttributeValues: { ':score': analysisResult.alignmentScore },
          }),
        );
      } catch (analysisError) {
        this.emitOperationalEvent({
          event: 'ANALYSIS_GENERATION_FAILED',
          level: 'error',
          message: 'Analysis generation failed',
          requestId,
          critical: true,
        });
        this.logger.error(JSON.stringify({
          event: 'ANALYSIS_GENERATION_FAILED',
          resumeId: resume.id,
          candidateId: profile.id,
          reason: analysisError instanceof Error ? analysisError.message : 'unknown',
        }));
      }

      this.emitOperationalEvent({
        event: 'RESUME_GENERATION_SUCCEEDED',
        level: 'info',
        message: 'Resume generation succeeded',
        requestId,
      });

      return {
        candidateId: profile.id,
        resumeId: resume.id,
        warnings: [...optimized.warnings, ...factualWarnings],
        ...(dto.resumeData !== undefined
          ? { legacyResumeDataUsed: true as const }
          : {}),
        analysis,
      };
    } catch (error: unknown) {
      try {
        await this.usersService.refundCredit(authUserId, {
          requestId,
          candidateId: profile.id,
          resumeId,
        });
      } catch (refundError: unknown) {
        this.emitOperationalEvent({
          event: 'CREDIT_REFUND_FAILED',
          level: 'error',
          message: 'Credit refund failed after resume generation error',
          requestId,
          critical: true,
        });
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
    const {
      pdfKey,
      pdfUrl: _pdfUrl,
      pdfTemplate: _pdfTemplate,
      pdfVersion: _pdfVersion,
      pdfGeneratedAt: _pdfGeneratedAt,
      ...rest
    } = existing;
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
    disposition: 'inline' | 'attachment' = 'attachment',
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
      disposition,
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

  async attachGeneratedDocx(
    id: string,
    payload: { docxKey: string },
  ): Promise<ResumeEntity> {
    const existing = await this.findOne(id);
    const item: ResumeEntity = {
      ...existing,
      docxKey: payload.docxKey,
      docxStatus: 'ready',
      docxGeneratedAt: Date.now(),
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

  async getGeneratedDocxDownloadUrl(
    userId: string,
    resumeId: string,
    expiresInSeconds = 604800,
  ): Promise<{ url: string }> {
    const resume = await this.findOne(resumeId);
    const isReady =
      resume.docxStatus === 'ready' &&
      Boolean(resume.docxKey);
    if (!isReady || !resume.docxKey) {
      throw new NotFoundException(`Generated docx not ready for resume "${resumeId}"`);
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
      resume.docxKey,
      expiresInSeconds,
      'attachment',
    );

    return { url };
  }

  private normalizePublicEditToken(token?: string): string | undefined {
    return token?.trim();
  }

  private hashPublicEditToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private normalizePublicEmail(email: string): string | undefined {
    return email?.trim().toLowerCase();
  }

  async updatePublicWithToken(
    id: string,
    dto: UpdateResumeDto,
    publicEditToken?: string,
  ): Promise<ResumeEntity> {
    await this.assertPublicResumeAccess(id, publicEditToken);
    return this.update(id, dto);
  }

  async assertPublicResumeAccess(
    resumeId: string,
    publicEditToken?: string,
  ): Promise<ResumeEntity> {
    const resume = await this.findOne(resumeId);
    const normalizedToken = this.normalizePublicEditToken(publicEditToken);

    if (!normalizedToken || !resume.publicEditTokenHash) {
      throw new ForbiddenException('Not allowed to update this public resume');
    }

    const incomingHash = this.hashPublicEditToken(normalizedToken);
    if (incomingHash !== resume.publicEditTokenHash) {
      throw new ForbiddenException('Not allowed to update this public resume');
    }

    return resume;
  }

  async getPublicResumeCheckoutContext(
    resumeId: string,
    publicEditToken?: string,
  ): Promise<{
    resumeId: string;
    candidateId: string;
    publicUserId: string;
    email: string;
  }> {
    const resume = await this.assertPublicResumeAccess(resumeId, publicEditToken);
    const profile = await this.candidateProfilesService.getById(resume.candidateId);

    if (!profile) {
      throw new NotFoundException('Candidate profile not found');
    }

    const publicUserId = typeof profile.userId === 'string' ? profile.userId.trim() : '';
    if (!publicUserId.startsWith('anon_') || publicUserId.length <= 'anon_'.length) {
      throw new ForbiddenException('Not allowed to checkout this resume');
    }

    const email = this.normalizePublicEmail(publicUserId.slice('anon_'.length));
    if (!email) {
      throw new ForbiddenException('Not allowed to checkout this resume');
    }

    return {
      resumeId: resume.id,
      candidateId: resume.candidateId,
      publicUserId,
      email,
    };
  }

  private async createPublicResume(dto: {
    candidateId: string;
    data: Record<string, unknown>;
    jobDescription: string;
    targetLanguage: 'pt' | 'en' | 'es';
    plan: ResumePlan;
    publicEditTokenHash: string;
    publicEditTokenIssuedAt: number;
  }): Promise<ResumeEntity> {
    const now = Date.now();
    const targetLanguage = dto.targetLanguage ?? 'pt';
    const data = finalizeResumeDataForPersistence(
      normalizeAtsResumeData(dto.data),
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
      publicEditTokenHash: dto.publicEditTokenHash,
      publicEditTokenIssuedAt: dto.publicEditTokenIssuedAt,
      createdAt: now,
      updatedAt: now,
    };

    await this.dynamoClient.send(
      new PutCommand({ TableName: this.tableName, Item: item }),
    );

    return item;
  }

  async generatePublicResumeFromFileOrText(
    email: string,
    fileBuffer: Buffer | undefined,
    mimeType: string | undefined,
    rawText: string | undefined,
    jobDescription: string,
    targetLanguage: 'pt' | 'en' | 'es',
    requestId?: string,
  ): Promise<any> {
    const normalizedRawText = rawText?.trim();

    if (!fileBuffer && !normalizedRawText) {
      throw new BadRequestException(
        'Forneça arquivo (PDF/DOCX) ou texto (rawText).',
      );
    }

    if (!jobDescription?.trim()) {
      throw new BadRequestException(
        'jobDescription é obrigatório para otimização ATS.',
      );
    }

    const publicUserId = `anon_${email.trim().toLowerCase()}`;
    let profile = await this.candidateProfilesService.getByUserId(publicUserId);
    if (!profile) {
      profile = await this.candidateProfilesService.upsertByUserId(publicUserId, {});
    }

    if (!profile) {
      throw new NotFoundException('Não foi possível criar perfil do candidato.');
    }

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
        throw new BadRequestException(RESUME_PARSE_USER_ACTIONABLE_MESSAGE);
      }

      const normalizedDocumentText = documentText.trim();
      if (!normalizedDocumentText) {
        throw new BadRequestException('Falha ao extrair texto: documento vazio.');
      }

      const extracted = await this.extractionAgent.extractFromDocumentText({
        candidateId: profile.id,
        sourcePdfKey: '',
        documentText: normalizedDocumentText,
      });
      const extractedResumeData = extracted.resumeData as unknown as Record<string, unknown>;

      const enforcedLanguage = targetLanguage;
      const resumeData = normalizeAtsResumeData(
        extractedResumeData,
        { preferredLang: enforcedLanguage },
      );

      const currentTemplate =
        typeof (resumeData as Record<string, unknown>)['template_key'] === 'string'
          ? String((resumeData as Record<string, unknown>)['template_key'])
          : 'modern';
      (resumeData as Record<string, unknown>).template_key = currentTemplate;

      const optimized = await this.optimizationAgent.optimize({
        candidateId: profile.id,
        jobDescription: jobDescription.trim(),
        resumeData: resumeData as Record<string, unknown>,
        targetLanguage: enforcedLanguage,
      });

      const factualWarnings = this.collectFactualWarnings(
        resumeData as Record<string, unknown>,
        optimized.resumeData as unknown as Record<string, unknown>,
      );

      // Generate a secure edit token for this public resume
      const publicEditToken = crypto.randomBytes(32).toString('hex');
      const publicEditTokenHash = this.hashPublicEditToken(publicEditToken);
      const publicEditTokenIssuedAt = Date.now();

      const resume = await this.createPublicResume({
        candidateId: profile.id,
        data: optimized.resumeData as unknown as Record<string, unknown>,
        jobDescription: jobDescription.trim(),
        targetLanguage: enforcedLanguage,
        plan: 'PREMIUM',
        publicEditTokenHash,
        publicEditTokenIssuedAt,
      });
      resumeId = resume.id;
      const warnings = [...optimized.warnings, ...factualWarnings];

      // Generate analysis (non-fatal)
      let analysis: ResumeAnalysisEntity | null = null;
      try {
        const analysisResult = await this.analysisAgent.analyzeAlignment({
          jobDescription: jobDescription.trim(),
          baseResumeData: resumeData as Record<string, unknown>,
          resumeData: optimized.resumeData as unknown as Record<string, unknown>,
          targetLanguage: enforcedLanguage,
          candidateId: profile.id,
        });

        analysis = await this.analysisService.create({
          id: uuidv4(),
          resumeId: resume.id,
          candidateId: profile.id,
          alignmentScore: analysisResult.alignmentScore,
          improvements: analysisResult.improvements,
          strengths: analysisResult.strengths,
          attentionPoints: analysisResult.attentionPoints,
          recommendations: analysisResult.recommendations,
          language: enforcedLanguage,
          template: currentTemplate,
          creditsUsed: 1,
          createdAt: Date.now(),
        });

        // Denormalize alignmentScore into resume entity
        await this.dynamoClient.send(
          new UpdateCommand({
            TableName: this.tableName,
            Key: { id: resume.id },
            UpdateExpression: 'SET alignmentScore = :score',
            ExpressionAttributeValues: { ':score': analysisResult.alignmentScore },
          }),
        );
      } catch (analysisError) {
        this.logger.error(`Falha ao gerar analise para curriculo publico: ${analysisError instanceof Error ? analysisError.message : 'unknown'}`);
      }

      return {
        candidateId: profile.id,
        resumeId: resume.id,
        warnings,
        analysis,
        publicEditToken,
        previewData: resume.data,
      };
    } catch (error) {
      throw error;
    }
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


    this.emitOperationalEvent({
      event: 'RESUME_GENERATION_STARTED',
      level: 'info',
      message: 'Resume generation started',
      requestId,
    });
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
        const parseFailureType = this.resolveParseFailureType(error);
        this.emitOperationalEvent({
          event: 'arquivo_curriculo_parse_falhou',
          level: 'error',
          message: `Resume parse failed: ${msg}`,
          requestId,
          critical: true,
        });
        this.logger.error(
          JSON.stringify({
            event: 'arquivo_curriculo_parse_falhou',
            candidateId: profile.id,
            requestId,
            parseFailureType,
            reason: msg,
          }),
        );
        if (fileBuffer) {
          throw new BadRequestException(RESUME_PARSE_USER_ACTIONABLE_MESSAGE);
        }

        if (error instanceof BadRequestException) {
          throw error;
        }

        throw new InternalServerErrorException(
          'Falha na extração de dados via IA. Tente novamente mais tarde.',
        );
      }

      const normalizedDocumentText = documentText.trim();
      if (!normalizedDocumentText) {
        throw new BadRequestException('Falha ao extrair texto: documento vazio.');
      }

      this.logger.log(
        JSON.stringify({
          event: 'RESUME_GENERATION_STEP',
          step: 'document_parsed',
          candidateId: profile.id,
          requestId,
          documentTextLength: normalizedDocumentText.length,
        }),
      );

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

        this.logger.log(
          JSON.stringify({
            event: 'RESUME_GENERATION_STEP',
            step: 'resume_extracted',
            candidateId: profile.id,
            requestId,
            model: extracted.model,
            extractedDataSize: JSON.stringify(extractedResumeData).length,
          }),
        );
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Erro na extração IA';
        this.emitOperationalEvent({
          event: 'arquivo_curriculo_parse_falhou',
          level: 'error',
          message: `AI extraction failed after parse: ${msg}`,
          requestId,
          critical: true,
        });
        this.logger.error(
          JSON.stringify({
            event: 'arquivo_curriculo_parse_falhou',
            candidateId: profile.id,
            requestId,
            reason: msg,
          }),
        );
        throw new InternalServerErrorException(
          'Falha na extração de dados via IA. Tente novamente mais tarde.',
        );
      }
      const enforcedLanguage: 'pt' | 'en' | 'es' = targetLanguage;
      // TODO(post-MVP): reativar gerar_melhoria/gerar_ats_score com policy por plano.
      const enforcedResumePlan: ResumePlan = 'PREMIUM';

      const resumeData = normalizeAtsResumeData(
        extractedResumeData,
        { preferredLang: enforcedLanguage },
      );

      const currentTemplate =
        typeof (resumeData as Record<string, unknown>)['template_key'] === 'string'
          ? String((resumeData as Record<string, unknown>)['template_key'])
          : 'modern';
      (resumeData as Record<string, unknown>).template_key = currentTemplate;


      const optimized = await this.optimizationAgent.optimize({
        candidateId: profile.id,
        jobDescription: jobDescription.trim(),
        resumeData: resumeData as Record<string, unknown>,
        targetLanguage: enforcedLanguage,
      });

      const factualWarnings = this.collectFactualWarnings(
        resumeData as Record<string, unknown>,
        optimized.resumeData as unknown as Record<string, unknown>,
      );

      const resume = await this.create({
        candidateId: profile.id,
        data: optimized.resumeData as unknown as Record<string, unknown>,
        jobDescription: jobDescription.trim(),
        targetLanguage: enforcedLanguage,
        plan: enforcedResumePlan,
      });
      resumeId = resume.id;
      const warnings = [...optimized.warnings, ...factualWarnings];

      this.logger.log(
        JSON.stringify({
          event: 'RESUME_GENERATION_STEP',
          step: 'resume_persisted',
          candidateId: profile.id,
          requestId,
          resumeId,
        }),
      );

      this.logger.log(
        JSON.stringify({
          event: 'RESUME_GENERATION_STEP',
          step: 'resume_optimized',
          candidateId: profile.id,
          requestId,
          resumeId,
          factualWarnings,
        }),
      );

      if (process.env.RESUME_GENERATION_DEBUG === 'true') {
        const optimizedSummary = optimized.resumeData.summary;
        this.logger.debug(
          JSON.stringify({
            event: 'RESUME_GENERATION_DEBUG',
            candidateId: profile.id,
            operation: 'generateResumeFromFileOrText',
            optimizedDataSize: JSON.stringify(optimized.resumeData).length,
            optimizedSummaryPreview:
              typeof optimizedSummary === 'string'
                ? optimizedSummary.slice(0, 180)
                : '',
          }),
        );
      }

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

      // Generate analysis (non-fatal)
      let analysis: ResumeAnalysisEntity | null = null;
      try {
        const analysisResult = await this.analysisAgent.analyzeAlignment({
          jobDescription: jobDescription.trim(),
          baseResumeData: resumeData as Record<string, unknown>,
          resumeData: optimized.resumeData as unknown as Record<string, unknown>,
          targetLanguage: enforcedLanguage,
          candidateId: profile.id,
        });

        analysis = await this.analysisService.create({
          id: uuidv4(),
          resumeId: resume.id,
          candidateId: profile.id,
          alignmentScore: analysisResult.alignmentScore,
          improvements: analysisResult.improvements,
          strengths: analysisResult.strengths,
          attentionPoints: analysisResult.attentionPoints,
          recommendations: analysisResult.recommendations,
          language: enforcedLanguage,
          template: currentTemplate,
          creditsUsed: 1,
          createdAt: Date.now(),
        });

        // Denormalize alignmentScore into resume entity for list display
        await this.dynamoClient.send(
          new UpdateCommand({
            TableName: this.tableName,
            Key: { id: resume.id },
            UpdateExpression: 'SET alignmentScore = :score',
            ExpressionAttributeValues: { ':score': analysisResult.alignmentScore },
          }),
        );
      } catch (analysisError) {
        this.emitOperationalEvent({
          event: 'ANALYSIS_GENERATION_FAILED',
          level: 'error',
          message: 'Analysis generation failed',
          requestId,
          critical: true,
        });
        this.logger.error(JSON.stringify({
          event: 'ANALYSIS_GENERATION_FAILED',
          resumeId: resume.id,
          candidateId: profile.id,
          reason: analysisError instanceof Error ? analysisError.message : 'unknown',
        }));
      }

      this.emitOperationalEvent({
        event: 'RESUME_GENERATION_SUCCEEDED',
        level: 'info',
        message: 'Resume generation succeeded',
        requestId,
      });

      return {
        candidateId: profile.id,
        resumeId: resume.id,
        warnings,
        analysis,
      };
    } catch (error: unknown) {
      try {
        await this.usersService.refundCredit(authUserId, {
          requestId,
          candidateId: profile.id,
          resumeId,
        });
      } catch (refundError: unknown) {
        this.emitOperationalEvent({
          event: 'CREDIT_REFUND_FAILED_IN_FILE_GENERATION',
          level: 'error',
          message: 'Credit refund failed after file generation error',
          requestId,
          critical: true,
        });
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
    const raw = Number(process.env.RESUME_MAX_TEXT_LENGTH ?? '20000');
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

  private resolveParseFailureType(error: unknown): ResumeParseFailureType {
    if (error instanceof ResumeParseException) {
      return error.failureType;
    }

    return 'unknown';
  }

  /**
   * Coleta validações factuais do currículo otimizado em relação ao currículo base.
   */
  private collectFactualWarnings(
    base: Record<string, unknown>,
    optimized: Record<string, unknown>,
  ): string[] {
    return [
      ...this.validateNoNewCompanies(base, optimized),
      ...this.validateNoNewCertifications(base, optimized),
      ...this.validateNoNewEducationInstitutions(base, optimized),
      ...this.validateNoNewExperienceDates(base, optimized),
      ...this.validateNoSuspiciousMetrics(base, optimized),
    ];
  }

  private validateNoNewCompanies(
    base: Record<string, unknown>,
    optimized: Record<string, unknown>,
  ): string[] {
    const baseExperiences = Array.isArray(base.experience) ? base.experience : [];
    const optimizedExperiences = Array.isArray(optimized.experience) ? optimized.experience : [];

    const baseCompanies = new Set(
      baseExperiences
        .map((e: any) => e?.company?.toLowerCase().trim())
        .filter(Boolean),
    );

    const newCompanies = optimizedExperiences
      .map((e: any) => e?.company?.trim())
      .filter((company: string) => company && !baseCompanies.has(company.toLowerCase()));

    if (newCompanies.length > 0) {
      this.logger.warn(
        JSON.stringify({
          event: 'FACTUAL_INTEGRITY_WARNING',
          reason: 'Optimized resume contains companies not present in the base resume.',
          newCompanies,
        }),
      );
      return [
        `O currículo otimizado contém empresas que parecem não estar no original: ${newCompanies.join(', ')}.`,
      ];
    }

    return [];
  }

  private validateNoNewCertifications(
    base: Record<string, unknown>,
    optimized: Record<string, unknown>,
  ): string[] {
    const baseCerts = Array.isArray(base.certifications) ? base.certifications : [];
    const optimizedCerts = Array.isArray(optimized.certifications)
      ? optimized.certifications
      : [];

    const normalize = (value: unknown): string =>
      typeof value === 'string' ? value.trim().toLowerCase() : '';
    const toCertKey = (item: unknown): string => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) return '';
      const cert = item as Record<string, unknown>;
      return `${normalize(cert.name)}|${normalize(cert.issuer)}`;
    };

    const baseKeys = new Set(baseCerts.map(toCertKey).filter(Boolean));
    const newCerts = optimizedCerts
      .map((item) => {
        const key = toCertKey(item);
        if (!key || baseKeys.has(key)) return '';
        const cert = item as Record<string, unknown>;
        const name = typeof cert.name === 'string' ? cert.name.trim() : '';
        const issuer = typeof cert.issuer === 'string' ? cert.issuer.trim() : '';
        return issuer ? `${name} (${issuer})` : name;
      })
      .filter(Boolean);

    if (newCerts.length > 0) {
      this.logger.warn(
        JSON.stringify({
          event: 'FACTUAL_INTEGRITY_WARNING',
          reason: 'Optimized resume contains certifications not present in the base resume.',
          newCertifications: newCerts,
        }),
      );
      return [
        `O currículo otimizado contém certificações que não estão no original: ${newCerts.join(', ')}.`,
      ];
    }

    return [];
  }

  private validateNoNewEducationInstitutions(
    base: Record<string, unknown>,
    optimized: Record<string, unknown>,
  ): string[] {
    const baseEducation = Array.isArray(base.education) ? base.education : [];
    const optimizedEducation = Array.isArray(optimized.education)
      ? optimized.education
      : [];
    const normalize = (value: unknown): string =>
      typeof value === 'string' ? value.trim().toLowerCase() : '';

    const baseInstitutions = new Set(
      baseEducation
        .map((item) =>
          item && typeof item === 'object' && !Array.isArray(item)
            ? normalize((item as Record<string, unknown>).institution)
            : '',
        )
        .filter(Boolean),
    );

    const newInstitutions = optimizedEducation
      .map((item) =>
        item && typeof item === 'object' && !Array.isArray(item)
          ? (item as Record<string, unknown>).institution
          : '',
      )
      .filter(
        (institution): institution is string =>
          typeof institution === 'string' &&
          institution.trim().length > 0 &&
          !baseInstitutions.has(institution.trim().toLowerCase()),
      );

    if (newInstitutions.length > 0) {
      this.logger.warn(
        JSON.stringify({
          event: 'FACTUAL_INTEGRITY_WARNING',
          reason: 'Optimized resume contains education institutions not present in the base resume.',
          newEducationInstitutions: newInstitutions,
        }),
      );
      return [
        `O currículo otimizado contém instituições de ensino novas: ${newInstitutions.join(', ')}.`,
      ];
    }

    return [];
  }

  private validateNoNewExperienceDates(
    base: Record<string, unknown>,
    optimized: Record<string, unknown>,
  ): string[] {
    const baseExperiences = Array.isArray(base.experience) ? base.experience : [];
    const optimizedExperiences = Array.isArray(optimized.experience) ? optimized.experience : [];
    const normalize = (value: unknown): string =>
      typeof value === 'string' ? value.trim().toLowerCase() : '';

    const baseByCompanyRole = new Map<string, { startDate: string; endDate: string }>();
    for (const item of baseExperiences) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const exp = item as Record<string, unknown>;
      const key = `${normalize(exp.company)}|${normalize(exp.role)}`;
      if (!key || key === '|') continue;
      baseByCompanyRole.set(key, {
        startDate: normalize(exp.start_date),
        endDate: normalize(exp.end_date),
      });
    }

    const dateChanges: string[] = [];
    for (const item of optimizedExperiences) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const exp = item as Record<string, unknown>;
      const company = typeof exp.company === 'string' ? exp.company.trim() : '';
      const role = typeof exp.role === 'string' ? exp.role.trim() : '';
      const key = `${normalize(exp.company)}|${normalize(exp.role)}`;
      if (!key || key === '|' || !baseByCompanyRole.has(key)) continue;

      const current = baseByCompanyRole.get(key)!;
      const optStart = normalize(exp.start_date);
      const optEnd = normalize(exp.end_date);
      if (current.startDate !== optStart || current.endDate !== optEnd) {
        dateChanges.push(
          `${role || '(sem cargo)'} @ ${company || '(sem empresa)'}: ${current.startDate || '""'}-${current.endDate || '""'} -> ${optStart || '""'}-${optEnd || '""'}`,
        );
      }
    }

    if (dateChanges.length > 0) {
      this.logger.warn(
        JSON.stringify({
          event: 'FACTUAL_INTEGRITY_WARNING',
          reason: 'Optimized resume changed start/end dates of existing experiences.',
          dateChanges,
        }),
      );
      return [
        'O currículo otimizado alterou datas de experiências existentes; revise a consistência factual.',
      ];
    }

    return [];
  }

  private validateNoSuspiciousMetrics(
    base: Record<string, unknown>,
    optimized: Record<string, unknown>,
  ): string[] {
    const baseText = this.collectNarrativeText(base).join('\n').toLowerCase();
    const optimizedText = this.collectNarrativeText(optimized);

    const metricPattern = /(\d+(?:[.,]\d+)?\s*%|\b\d+(?:[.,]\d+)?\s*(?:k|m|mil|mi|milh(?:ão|oes|ões)?|million|billion)\b)/gi;
    const found = new Set<string>();

    for (const text of optimizedText) {
      const matches = text.match(metricPattern) ?? [];
      for (const match of matches) {
        const normalized = match.trim().toLowerCase();
        if (normalized && !baseText.includes(normalized)) {
          found.add(match.trim());
        }
      }
    }

    if (found.size > 0) {
      const suspiciousMetrics = Array.from(found);
      this.logger.warn(
        JSON.stringify({
          event: 'FACTUAL_INTEGRITY_WARNING',
          reason: 'Optimized resume introduced metrics not found in the base resume text.',
          suspiciousMetrics,
        }),
      );
      return [
        `O currículo otimizado pode ter introduzido métricas novas: ${suspiciousMetrics.join(', ')}.`,
      ];
    }

    return [];
  }

  private collectNarrativeText(data: Record<string, unknown>): string[] {
    const texts: string[] = [];
    const appendString = (value: unknown): void => {
      if (typeof value === 'string' && value.trim().length > 0) {
        texts.push(value.trim());
      }
    };

    appendString(data.summary);
    appendString(data.title);

    const sections = ['experience', 'projects', 'education', 'certifications'] as const;
    for (const section of sections) {
      const items = data[section];
      if (!Array.isArray(items)) continue;
      for (const item of items) {
        if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
        const record = item as Record<string, unknown>;
        for (const value of Object.values(record)) {
          if (Array.isArray(value)) {
            for (const nested of value) {
              appendString(nested);
              if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
                for (const deep of Object.values(nested as Record<string, unknown>)) {
                  appendString(deep);
                }
              }
            }
          } else {
            appendString(value);
          }
        }
      }
    }

    return texts;
  }

  private emitOperationalEvent(input: {
    event: string;
    level: 'info' | 'warn' | 'error';
    message: string;
    requestId?: string;
    statusCode?: number;
    critical?: boolean;
  }): void {
    this.operationalEventsService?.emit(input);
  }
}


