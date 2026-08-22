import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  GoneException,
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
  GetCommand,
  PutCommand,
  QueryCommand,
  ScanCommand,
  UpdateCommand,
  DeleteCommand,
} from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import {
  finalizeResumeDataForPersistence,
  normalizeAtsResumeData,
} from '../../common/shared/resume-data-normalize';
import {
  sanitizeAttributionSnapshot,
  type AttributionSnapshot,
} from '../../common/shared/attribution';
import { resolveResumeTemplateId } from '../../common/shared/resume-template';
import { OptimizationAgentService } from '../../infrastructure/ai/optimization-agent/optimization-agent.service';

import { S3Service } from '../../infrastructure/aws/s3/s3.service';
import {
  ResumeParserService,
} from '../../infrastructure/renderer/services/resume-parser.service';
import type { ResumeTemplateId } from '../../infrastructure/renderer/types/pdf-renderer.types';
import { ExtractionAgentService } from '../../infrastructure/ai/extraction-agent/extraction-agent.service';
import { CandidateProfilesService } from './candidate-profiles.service';
import { UpdateResumeDto } from './dto/update-resume.dto';
import { ResumeEntity, ResumePlan } from './entities/resume.entity';
import type { PublicResumeGenerationStatus } from './entities/resume.entity';
import { CreatePublicDraftDto } from './dto/create-public-draft.dto';
import { FinalizePublicDraftDto } from './dto/finalize-public-draft.dto';
import { AnalysisService } from './analysis.service';
import { RESUME_PARSE_USER_ACTIONABLE_MESSAGE } from './resume-validation.constants';
import { OperationalEventsService } from '../../common/operational-events/operational-events.service';
import { MonitoringService } from '../monitoring/monitoring.service';
import { ResumeExtractionsService } from './resume-extractions.service';

interface CreateResumeInput {
  candidateId: string;
  data: Record<string, unknown>;
  jobDescription?: string;
  targetLanguage?: 'pt' | 'en' | 'es';
  plan?: ResumePlan;
}

interface AttachGeneratedPdfInput {
  pdfKey: string;
  templateId: ResumeTemplateId;
  version: string;
  pdfHash?: string;
}

interface AttachGeneratedDocxInput {
  docxKey: string;
  templateId: ResumeTemplateId;
  version: string;
  docxHash?: string;
}

interface ExtractionCacheEntry {
  expiresAt: number;
  resumeData: Record<string, unknown>;
}

interface StructuredResumeData {
  personalData?: {
    fullName?: string;
    city?: string;
    phone?: string;
    linkedin?: string;
  };
  experiences?: Array<{
    role?: string;
    organization?: string;
    period?: string;
    activities?: string;
  }>;
  education?: Array<{
    level?: string;
    course?: string;
    institution?: string;
    status?: 'completed' | 'in_progress';
  }>;
  skills?: string[];
}

interface PublicGenerationContext {
  sourceType?: 'upload' | 'old_resume' | 'from_scratch';
  profession?: string;
  situation?: string;
  experienceType?: string;
  resumeStatus?: string;
  hasJob?: boolean;
}

interface PublicDraftPayload {
  email: string;
  rawText?: string;
  fileBase64?: string;
  fileMimeType?: string;
  jobDescription: string;
  targetLanguage: 'pt' | 'en' | 'es';
  selectedTemplate?: string;
  consentGiven: boolean;
  attribution?: string;
  extractionId?: string;
  extractionToken?: string;
  extractionSourceHash?: string;
  structuredResumeData?: string;
  context: PublicGenerationContext;
}

interface PublicDraftGenerationContext {
  draftId: string;
  publicEditToken: string;
  publicEditTokenHash: string;
  publicEditTokenIssuedAt: number;
  createdAt: number;
  finalizeIdempotencyHash: string;
}

export interface PublicDraftStatusResponse {
  draftId: string;
  status: PublicResumeGenerationStatus;
  resumeId?: string;
  error?: string;
}

export interface PublicDraftRecoveryResponse {
  draftId: string;
  resumeId: string;
  publicEditToken: string;
  status: PublicResumeGenerationStatus;
  generationStatus: PublicResumeGenerationStatus;
  error?: string;
  result?: Awaited<ReturnType<ResumesService['getPublicResume']>>;
}

export interface PublicResumeAccess {
  offerCode: 'PDF_ONLY' | 'COMPLETE' | null;
  canDownloadPdf: boolean;
  canEditBasic: boolean;
  canEditFull: boolean;
  canChangeTemplate: boolean;
  canDownloadDocx: boolean;
  canViewFullReport: boolean;
}

const EXTRACTION_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const EXTRACTION_CACHE_MAX_ENTRIES = 100;
const DEFAULT_PUBLIC_JOB_DESCRIPTION =
  'Objetivo profissional geral para otimização ATS.';
const COMPLETE_OFFER_CODES = new Set(['COMPLETE', 'resume_complete']);
const PDF_ONLY_OFFER_CODES = new Set(['PDF_ONLY', 'resume_pdf']);
const BASIC_PUBLIC_EDIT_FIELDS = new Set([
  'name',
  'title',
  'email',
  'phone_e164',
  'phone_display',
  'location',
  'linkedin_url',
  'linkedin_label',
  'github_url',
  'github_label',
  'extra_links',
  'website_url',
  'website_label',
  'summary',
]);

@Injectable()
export class ResumesService {
  private readonly tableName = process.env.TABLE_RESUMES ?? 'applin-resumes';
  private readonly transactionsTable = process.env.TABLE_TRANSACTIONS ?? 'Transactions';
  private readonly publicResumeAccessTtlMs = this.parsePublicResumeAccessTtlMs();
  private readonly logger = new Logger(ResumesService.name);
  private readonly extractionCache = new Map<string, ExtractionCacheEntry>();

  private getPublicDraftSecret(): string {
    const secret = process.env.PUBLIC_DRAFT_SECRET?.trim();
    if (!secret || secret.length < 32) {
      throw new InternalServerErrorException(
        'PUBLIC_DRAFT_SECRET must contain at least 32 characters',
      );
    }
    return secret;
  }

  private hashWithDraftSecret(value: string): string {
    return crypto
      .createHmac('sha256', this.getPublicDraftSecret())
      .update(value)
      .digest('hex');
  }

  private createDraftIdentity(idempotencyKey: string): {
    draftId: string;
    publicEditToken: string;
  } {
    return {
      draftId: `draft_${this.hashWithDraftSecret(`draft:${idempotencyKey}`).slice(0, 48)}`,
      publicEditToken: this.hashWithDraftSecret(`token:${idempotencyKey}`),
    };
  }

  private encryptDraftPayload(
    payload: PublicDraftPayload,
    publicEditToken: string,
  ): ResumeEntity['draftPayload'] {
    const key = crypto
      .createHmac('sha256', this.getPublicDraftSecret())
      .update(`payload:${publicEditToken}`)
      .digest();
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const ciphertext = Buffer.concat([
      cipher.update(JSON.stringify(payload), 'utf8'),
      cipher.final(),
    ]);

    return {
      algorithm: 'aes-256-gcm',
      ciphertext: ciphertext.toString('base64'),
      iv: iv.toString('base64'),
      authTag: cipher.getAuthTag().toString('base64'),
      version: 1,
    };
  }

  private decryptDraftPayload(
    resume: ResumeEntity,
    publicEditToken: string,
  ): PublicDraftPayload {
    const encrypted = resume.draftPayload;
    if (
      !encrypted ||
      encrypted.algorithm !== 'aes-256-gcm' ||
      encrypted.version !== 1
    ) {
      throw new InternalServerErrorException(
        'Public draft payload is unavailable',
      );
    }
    const key = crypto
      .createHmac('sha256', this.getPublicDraftSecret())
      .update(`payload:${publicEditToken}`)
      .digest();
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      key,
      Buffer.from(encrypted.iv, 'base64'),
    );
    decipher.setAuthTag(Buffer.from(encrypted.authTag, 'base64'));
    const plaintext = Buffer.concat([
      decipher.update(Buffer.from(encrypted.ciphertext, 'base64')),
      decipher.final(),
    ]).toString('utf8');
    return JSON.parse(plaintext) as PublicDraftPayload;
  }

  private buildPublicDraftPayload(
    dto: CreatePublicDraftDto,
  ): PublicDraftPayload {
    const providedJobDescription = dto.jobDescription?.trim();
    const profession = dto.profession?.trim();
    // O fluxo público permite pular a etapa da vaga. Nesse caso a profissão
    // escolhida ainda fornece um alvo válido para a otimização ATS.
    const jobDescription = providedJobDescription || (
      profession
        ? `Atuação profissional desejada: ${profession}`
        : DEFAULT_PUBLIC_JOB_DESCRIPTION
    );

    return {
      email: dto.email.trim().toLowerCase(),
      rawText: dto.rawText?.trim(),
      fileBase64: dto.fileBase64,
      fileMimeType: dto.fileMimeType,
      jobDescription,
      targetLanguage: dto.targetLanguage,
      selectedTemplate: dto.selectedTemplate,
      consentGiven: dto.consentGiven ?? false,
      attribution: dto.attribution,
      extractionId: dto.extractionId,
      extractionToken: dto.extractionToken,
      extractionSourceHash: dto.extractionSourceHash,
      structuredResumeData: dto.structuredResumeData,
      context: {
        sourceType: dto.sourceType,
        profession,
        situation: dto.situation,
        experienceType: dto.experienceType,
        resumeStatus: dto.resumeStatus,
        hasJob: dto.hasJob,
      },
    };
  }

  async createPublicDraft(dto: CreatePublicDraftDto): Promise<{
    draftId: string;
    status: 'DRAFT';
    publicEditToken: string;
  }> {
    const payload = this.buildPublicDraftPayload(dto);
    const hasReusableExtraction = Boolean(
      payload.extractionId &&
        payload.extractionToken &&
        payload.extractionSourceHash,
    );
    if (!payload.rawText && !payload.fileBase64 && !payload.structuredResumeData && !hasReusableExtraction) {
      throw new BadRequestException(
        'Forneça rawText ou structuredResumeData para criar o draft.',
      );
    }
    const { draftId, publicEditToken } = this.createDraftIdentity(
      dto.idempotencyKey,
    );
    const requestHash = crypto
      .createHash('sha256')
      .update(JSON.stringify(payload))
      .digest('hex');
    const now = Date.now();
    const publicUserId = `anon_${payload.email}`;
    const profile = await this.candidateProfilesService.upsertByUserId(
      publicUserId,
      {},
    );
    if (!profile) {
      throw new NotFoundException(
        'Não foi possível criar perfil do candidato.',
      );
    }

    const item: ResumeEntity = {
      id: draftId,
      candidateId: profile.id,
      plan: 'FREE',
      data: payload.selectedTemplate
        ? { template_key: payload.selectedTemplate }
        : {},
      targetLanguage: payload.targetLanguage,
      publicEditTokenHash: this.hashPublicEditToken(publicEditToken),
      publicEditTokenIssuedAt: now,
      generationStatus: 'DRAFT',
      draftPayload: this.encryptDraftPayload(payload, publicEditToken),
      draftRequestHash: requestHash,
      createdAt: now,
      updatedAt: now,
    };

    try {
      await this.dynamoClient.send(
        new PutCommand({
          TableName: this.tableName,
          Item: item,
          ConditionExpression: 'attribute_not_exists(id)',
        }),
      );
    } catch (error) {
      if (!this.isConditionalCheckFailure(error)) throw error;
      const existing = await this.findOne(draftId);
      if (existing.draftRequestHash !== requestHash) {
        throw new ConflictException(
          'Idempotency key already used with different draft data',
        );
      }
    }

    return { draftId, status: 'DRAFT', publicEditToken };
  }

  async finalizePublicDraft(
    draftId: string,
    dto: FinalizePublicDraftDto,
    publicEditToken?: string,
  ): Promise<PublicDraftStatusResponse> {
    const draft = await this.assertPublicResumeAccess(draftId, publicEditToken);
    if (!draft.generationStatus) {
      throw new BadRequestException('Resume is not a public draft');
    }
    const normalizedToken = this.normalizePublicEditToken(publicEditToken);
    if (!normalizedToken) {
      throw new ForbiddenException('Public draft token is required');
    }
    const finalizeIdempotencyHash = this.hashWithDraftSecret(
      `finalize:${dto.idempotencyKey}`,
    );

    if (draft.generationStatus !== 'DRAFT') {
      if (draft.finalizeIdempotencyHash !== finalizeIdempotencyHash) {
        throw new ConflictException(
          'Draft was finalized with another idempotency key',
        );
      }
      return this.toPublicDraftStatus(draft);
    }

    try {
      await this.dynamoClient.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { id: draftId },
          UpdateExpression:
            'SET generationStatus = :queued, finalizeIdempotencyHash = :hash, updatedAt = :updatedAt REMOVE generationError',
          ConditionExpression:
            'generationStatus = :draft AND attribute_not_exists(finalizeIdempotencyHash)',
          ExpressionAttributeValues: {
            ':draft': 'DRAFT',
            ':queued': 'QUEUED',
            ':hash': finalizeIdempotencyHash,
            ':updatedAt': Date.now(),
          },
        }),
      );
    } catch (error) {
      if (!this.isConditionalCheckFailure(error)) throw error;
      const existing = await this.findOne(draftId);
      if (existing.finalizeIdempotencyHash !== finalizeIdempotencyHash) {
        throw new ConflictException(
          'Draft was finalized with another idempotency key',
        );
      }
      return this.toPublicDraftStatus(existing);
    }

    setImmediate(() => {
      void this.processPublicDraft(draftId, normalizedToken).catch(
        (error: unknown) => {
          this.logger.error(
            `Public draft processing failed for ${draftId}: ${error instanceof Error ? error.message : 'unknown'}`,
          );
        },
      );
    });
    return { draftId, status: 'QUEUED' };
  }

  async getPublicDraftStatus(
    draftId: string,
    publicEditToken?: string,
  ): Promise<PublicDraftStatusResponse> {
    const draft = await this.assertPublicResumeAccess(draftId, publicEditToken);
    if (!draft.generationStatus) {
      throw new BadRequestException('Resume is not a public draft');
    }
    return this.toPublicDraftStatus(draft);
  }

  async recoverPublicDraft(
    draftId: string,
    publicEditToken?: string,
  ): Promise<PublicDraftRecoveryResponse> {
    const draft = await this.assertPublicResumeAccess(draftId, publicEditToken);
    if (!draft.generationStatus) {
      throw new BadRequestException('Resume is not a public draft');
    }
    const normalizedToken = this.normalizePublicEditToken(publicEditToken);
    if (!normalizedToken) {
      throw new ForbiddenException('Public draft token is required');
    }

    const recovery: PublicDraftRecoveryResponse = {
      draftId: draft.id,
      resumeId: draft.id,
      publicEditToken: normalizedToken,
      status: draft.generationStatus,
      generationStatus: draft.generationStatus,
      ...(draft.generationStatus === 'FAILED'
        ? { error: draft.generationError ?? 'GENERATION_FAILED' }
        : {}),
    };

    if (draft.generationStatus === 'COMPLETED') {
      recovery.result = await this.getPublicResume(draft.id, normalizedToken);
    }

    return recovery;
  }

  async processPublicDraft(
    draftId: string,
    publicEditToken: string,
  ): Promise<void> {
    let draft = await this.assertPublicResumeAccess(draftId, publicEditToken);
    if (draft.generationStatus !== 'QUEUED') return;
    try {
      await this.dynamoClient.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { id: draftId },
          UpdateExpression:
            'SET generationStatus = :processing, updatedAt = :updatedAt',
          ConditionExpression: 'generationStatus = :queued',
          ExpressionAttributeValues: {
            ':queued': 'QUEUED',
            ':processing': 'PROCESSING',
            ':updatedAt': Date.now(),
          },
        }),
      );
      draft = { ...draft, generationStatus: 'PROCESSING' };
      const payload = this.decryptDraftPayload(draft, publicEditToken);
      const preExtractedResumeData = payload.extractionSourceHash
        ? await this.resumeExtractionsService.getReusableExtraction({
            id: payload.extractionId,
            token: payload.extractionToken,
            sourceHash: payload.extractionSourceHash,
            targetLanguage: payload.targetLanguage,
          })
        : null;
      const fileBuffer = payload.fileBase64
        ? Buffer.from(payload.fileBase64, 'base64')
        : undefined;
      await this.generatePublicResumeFromFileOrText(
        payload.email,
        fileBuffer,
        payload.fileMimeType,
        payload.rawText,
        payload.jobDescription,
        payload.targetLanguage,
        payload.selectedTemplate,
        undefined,
        payload.consentGiven,
        payload.attribution,
        payload.extractionId,
        payload.extractionToken,
        payload.structuredResumeData,
        payload.context,
        {
          draftId,
          publicEditToken,
          publicEditTokenHash: draft.publicEditTokenHash as string,
          publicEditTokenIssuedAt: draft.publicEditTokenIssuedAt as number,
          createdAt: draft.createdAt,
          finalizeIdempotencyHash: draft.finalizeIdempotencyHash as string,
        },
        preExtractedResumeData ?? undefined,
      );
    } catch (error) {
      if (this.isConditionalCheckFailure(error)) return;
      await this.dynamoClient.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { id: draftId },
          UpdateExpression:
            'SET generationStatus = :failed, generationError = :error, updatedAt = :updatedAt',
          ExpressionAttributeValues: {
            ':failed': 'FAILED',
            ':error': 'GENERATION_FAILED',
            ':updatedAt': Date.now(),
          },
        }),
      );
      throw error;
    }
  }

  async ensurePaidPublicDraftCompleted(
    draftId: string,
    publicEditToken: string,
    orderId: string,
    offerCode: 'PDF_ONLY' | 'COMPLETE',
  ): Promise<void> {
    let current = await this.findOne(draftId);
    if (!current.generationStatus || current.generationStatus === 'COMPLETED') return;
    if (current.generationStatus === 'FAILED') {
      // A falha anterior pode ter ocorrido antes do pagamento (por exemplo,
      // extração/IA temporariamente indisponível). Como o pagamento já foi
      // confirmado, a entrega deve poder reprocessar o mesmo draft uma vez,
      // mantendo a proteção de concorrência do finalize.
      try {
        await this.dynamoClient.send(
          new UpdateCommand({
            TableName: this.tableName,
            Key: { id: draftId },
            UpdateExpression:
              'SET generationStatus = :draft, updatedAt = :updatedAt REMOVE generationError, finalizeIdempotencyHash',
            ConditionExpression: 'generationStatus = :failed',
            ExpressionAttributeValues: {
              ':failed': 'FAILED',
              ':draft': 'DRAFT',
              ':updatedAt': Date.now(),
            },
          }),
        );
        current = { ...current, generationStatus: 'DRAFT' };
      } catch (error: unknown) {
        if (!this.isConditionalCheckFailure(error)) throw error;
        current = await this.findOne(draftId);
        if (!current.generationStatus || current.generationStatus === 'COMPLETED') return;
        if (current.generationStatus !== 'DRAFT') {
          throw new BadRequestException('Public draft generation failed');
        }
      }
    }

    await this.finalizePublicDraft(
      draftId,
      { idempotencyKey: `paid_${orderId}`, intent: offerCode },
      publicEditToken,
    );

    const deadline = Date.now() + 120_000;
    while (Date.now() < deadline) {
      const draft = await this.findOne(draftId);
      if (draft.generationStatus === 'COMPLETED') return;
      if (draft.generationStatus === 'FAILED') {
        throw new BadRequestException('Public draft generation failed');
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    throw new InternalServerErrorException('Public draft generation timed out');
  }

  private toPublicDraftStatus(draft: ResumeEntity): PublicDraftStatusResponse {
    const status = draft.generationStatus as PublicResumeGenerationStatus;
    return {
      draftId: draft.id,
      status,
      ...(status === 'COMPLETED' ? { resumeId: draft.id } : {}),
      ...(status === 'FAILED'
        ? { error: draft.generationError ?? 'GENERATION_FAILED' }
        : {}),
    };
  }

  private isConditionalCheckFailure(error: unknown): boolean {
    return Boolean(
      error &&
        typeof error === 'object' &&
        'name' in error &&
        error.name === 'ConditionalCheckFailedException',
    );
  }

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
    private readonly candidateProfilesService: CandidateProfilesService,
    private readonly optimizationAgent: OptimizationAgentService,
    private readonly resumeParserService: ResumeParserService,
    private readonly extractionAgent: ExtractionAgentService,
    private readonly analysisService: AnalysisService,
    private readonly resumeExtractionsService: ResumeExtractionsService,
    @Optional()
    private readonly operationalEventsService?: OperationalEventsService,
    @Optional() private readonly s3Service?: S3Service,
    @Optional() private readonly monitoringService?: MonitoringService,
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
      data,
      jobDescription: dto.jobDescription,
      targetLanguage,
      contentVersion: 1,
      pdfStatus: 'not_generated',
      docxStatus: 'not_generated',
      createdAt: now,
      updatedAt: now,
    };

    await this.dynamoClient.send(
      new PutCommand({ TableName: this.tableName, Item: item }),
    );

    return item;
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

  async deleteResume(id: string): Promise<void> {
    await this.dynamoClient.send(
      new DeleteCommand({
        TableName: this.tableName,
        Key: { id },
      }),
    );
  }

  async update(id: string, dto: UpdateResumeDto): Promise<ResumeEntity> {
    const existing = await this.findOne(id);
    const targetLanguage =
      dto.targetLanguage ?? existing.targetLanguage ?? 'pt';
    const existingData = existing.data as Record<string, unknown>;
    const incomingData =
      dto.data && Object.keys(dto.data).length > 0
        ? (dto.data as Record<string, unknown>)
        : null;
    const data =
      incomingData
        ? finalizeResumeDataForPersistence(
          normalizeAtsResumeData({
            ...incomingData,
            template_key:
              Object.prototype.hasOwnProperty.call(incomingData, 'template_key')
                ? incomingData.template_key
                : this.readResumeTemplateKey(existingData),
          }),
          targetLanguage,
        )
        : existing.data;
    const {
      pdfKey,
      pdfUrl: _pdfUrl,
      pdfTemplate: _pdfTemplate,
      pdfVersion: _pdfVersion,
      pdfHash: _pdfHash,
      pdfGeneratedAt: _pdfGeneratedAt,
      docxKey,
      docxUrl: _docxUrl,
      docxStatus: _docxStatus,
      docxTemplate: _docxTemplate,
      docxVersion: _docxVersion,
      docxHash: _docxHash,
      docxGeneratedAt: _docxGeneratedAt,
      ...rest
    } = existing;

    const targetJobDescription = dto.jobDescription ?? existing.jobDescription;
    const item: ResumeEntity = {
      ...rest,
      data,
      jobDescription: targetJobDescription,
      targetLanguage,
      contentVersion: this.resolveContentVersion(existing) + 1,
      pdfStatus: pdfKey ? 'stale' : 'not_generated',
      docxStatus: docxKey ? 'stale' : 'not_generated',
      updatedAt: Date.now(),
    };

    const updateExpressionParts = [
      '#data = :data',
      'targetLanguage = :targetLanguage',
      'contentVersion = :contentVersion',
      'pdfStatus = :pdfStatus',
      'docxStatus = :docxStatus',
      'updatedAt = :updatedAt',
    ];
    const expressionAttributeNames: Record<string, string> = {
      '#data': 'data',
    };
    const expressionAttributeValues: Record<string, any> = {
      ':data': data,
      ':targetLanguage': targetLanguage,
      ':contentVersion': item.contentVersion,
      ':pdfStatus': item.pdfStatus,
      ':docxStatus': item.docxStatus,
      ':updatedAt': item.updatedAt,
    };

    if (targetJobDescription !== undefined) {
      updateExpressionParts.push('jobDescription = :jobDescription');
      expressionAttributeValues[':jobDescription'] = targetJobDescription;
    }

    await this.dynamoClient.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: { id },
        UpdateExpression: `SET ${updateExpressionParts.join(', ')}`,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
      }),
    );

    // Sync candidate profile with updated resume data
    if (existing.candidateId && dto.data && Object.keys(dto.data).length > 0) {
      try {
        const profile = await this.candidateProfilesService.getById(
          existing.candidateId,
        );
        if (profile && profile.userId && profile.userId.startsWith('anon_')) {
          const resumeData = data as Record<string, any>;
          await this.candidateProfilesService.upsertByUserId(profile.userId, {
            name: resumeData.name || undefined,
            email: resumeData.email || undefined,
            phoneE164:
              resumeData.phone_e164 || resumeData.phone_display || undefined,
            location: resumeData.location || undefined,
          });
        }
      } catch (profileError) {
        this.logger.error(
          `Falha ao sincronizar perfil do candidato na atualizacao do curriculo: ${profileError instanceof Error ? profileError.message : 'unknown'}`,
        );
      }
    }

    return item;
  }

  async getGeneratedPdfDownloadUrl(
    userId: string,
    resumeId: string,
    expiresInSeconds = 604800,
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
    payload: AttachGeneratedDocxInput,
  ): Promise<ResumeEntity> {
    const existing = await this.findOne(id);
    const item: ResumeEntity = {
      ...existing,
      docxKey: payload.docxKey,
      docxStatus: 'ready',
      docxTemplate: payload.templateId,
      docxVersion: payload.version,
      docxHash: payload.docxHash,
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
    const legacyReady = resume.docxStatus == null;
    const isReady =
      (resume.docxStatus === 'ready' || legacyReady) &&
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

  async markDocxGenerationFailed(id: string): Promise<void> {
    const existing = await this.findOne(id);
    const item: ResumeEntity = {
      ...existing,
      docxStatus: 'failed',
      updatedAt: Date.now(),
    };

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: item,
      }),
    );
  }

  private normalizePublicEditToken(token?: string): string | undefined {
    return token?.trim();
  }

  private parsePublicResumeAccessTtlMs(): number {
    const rawValue = process.env.PUBLIC_RESUME_ACCESS_TTL_MS?.trim();
    const parsed = rawValue ? Number.parseInt(rawValue, 10) : Number.NaN;

    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }

    return 604800000;
  }

  private hashPublicEditToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  async issuePublicEditTokenForPaidOrder(resumeId: string): Promise<string> {
    await this.findOne(resumeId);
    const publicEditToken = crypto.randomBytes(32).toString('hex');
    const now = Date.now();

    await this.dynamoClient.send(new UpdateCommand({
      TableName: this.tableName,
      Key: { id: resumeId },
      UpdateExpression: 'SET publicEditTokenHash = :publicEditTokenHash, publicEditTokenIssuedAt = :publicEditTokenIssuedAt, updatedAt = :updatedAt',
      ExpressionAttributeValues: {
        ':publicEditTokenHash': this.hashPublicEditToken(publicEditToken),
        ':publicEditTokenIssuedAt': now,
        ':updatedAt': now,
      },
    }));

    return publicEditToken;
  }

  private normalizePublicEmail(email: string): string | undefined {
    return email?.trim().toLowerCase();
  }

  async updatePublicWithToken(
    id: string,
    dto: UpdateResumeDto,
    publicEditToken?: string,
  ): Promise<ResumeEntity> {
    const resume = await this.assertPublicResumeAccess(id, publicEditToken);
    const access = await this.getPublicResumeAccessForResume(resume.id);

    if (!access.canEditFull) {
      const incomingData = dto.data ?? {};
      if (dto.targetLanguage !== undefined || dto.jobDescription !== undefined) {
        throw new ForbiddenException('Complete unlock is required to update this resume field');
      }

      const existingData = resume.data as Record<string, unknown>;
      if (
        Object.prototype.hasOwnProperty.call(incomingData, 'template_key') &&
        incomingData.template_key !== existingData.template_key
      ) {
        throw new ForbiddenException('Complete unlock is required to change resume template');
      }

      const protectedFields = Object.keys(incomingData).filter(
        (key) => key !== 'template_key' && !BASIC_PUBLIC_EDIT_FIELDS.has(key),
      );
      if (protectedFields.length > 0) {
        throw new ForbiddenException('Complete unlock is required to edit protected resume sections');
      }

      const basicData = Object.fromEntries(
        Object.entries(incomingData).filter(([key]) => BASIC_PUBLIC_EDIT_FIELDS.has(key)),
      );
      return this.update(id, {
        data: {
          ...existingData,
          ...basicData,
          template_key: existingData.template_key,
        },
      });
    }

    return this.update(id, dto);
  }

  async getPublicResumeAccess(
    resumeId: string,
    publicEditToken?: string,
  ): Promise<PublicResumeAccess> {
    const resume = await this.assertPublicResumeAccess(resumeId, publicEditToken);
    return this.getPublicResumeAccessForResume(resume.id);
  }

  private async getPublicResumeAccessForResume(resumeId: string): Promise<PublicResumeAccess> {
    const baseAccess: PublicResumeAccess = {
      offerCode: null,
      canDownloadPdf: false,
      canEditBasic: true,
      canEditFull: false,
      canChangeTemplate: false,
      canDownloadDocx: false,
      canViewFullReport: false,
    };

    const approvedOrders: Record<string, unknown>[] = [];
    let exclusiveStartKey: Record<string, unknown> | undefined;

    do {
      const result = await this.dynamoClient.send(new ScanCommand({
        TableName: this.transactionsTable,
        ExclusiveStartKey: exclusiveStartKey,
        FilterExpression: 'resumeId = :resumeId AND #status = :status AND isMicroSaas = :isMicroSaas',
        ExpressionAttributeNames: {
          '#status': 'status',
        },
        ExpressionAttributeValues: {
          ':resumeId': resumeId,
          ':status': 'APPROVED_CREDITED',
          ':isMicroSaas': true,
        },
      }));
      approvedOrders.push(...((result.Items ?? []) as Record<string, unknown>[]));
      exclusiveStartKey = result.LastEvaluatedKey as Record<string, unknown> | undefined;
    } while (exclusiveStartKey);

    const hasComplete = approvedOrders.some((order) => {
      const offerId = typeof order.offerId === 'string' ? order.offerId : undefined;
      return offerId ? COMPLETE_OFFER_CODES.has(offerId) : false;
    });

    if (hasComplete) {
      return {
        offerCode: 'COMPLETE',
        canDownloadPdf: true,
        canEditBasic: true,
        canEditFull: true,
        canChangeTemplate: true,
        canDownloadDocx: true,
        canViewFullReport: true,
      };
    }

    const hasPdfOnly = approvedOrders.some((order) => {
      const offerId = typeof order.offerId === 'string' ? order.offerId : undefined;
      return offerId ? PDF_ONLY_OFFER_CODES.has(offerId) : false;
    });

    if (hasPdfOnly) {
      return {
        ...baseAccess,
        offerCode: 'PDF_ONLY',
        canDownloadPdf: true,
      };
    }

    return baseAccess;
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

    if (
      typeof resume.publicEditTokenIssuedAt === 'number' &&
      Number.isFinite(resume.publicEditTokenIssuedAt) &&
      resume.publicEditTokenIssuedAt > 0 &&
      Date.now() - resume.publicEditTokenIssuedAt > this.publicResumeAccessTtlMs
    ) {
      throw new GoneException(
        'Esta versao otimizada expirou. Gere um novo curriculo para continuar.',
      );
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
    templateId: ResumeTemplateId;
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
      templateId: this.readResumeTemplateKey(
        resume.data as Record<string, unknown>,
      ),
    };
  }

  private async createPublicResume(dto: {
    id?: string;
    candidateId: string;
    data: Record<string, unknown>;
    originalData?: Record<string, unknown>;
    jobDescription: string;
    targetLanguage: 'pt' | 'en' | 'es';
    plan: ResumePlan;
    publicEditTokenHash: string;
    publicEditTokenIssuedAt: number;
    alignmentScore?: number;
    attribution?: AttributionSnapshot;
    generationStatus?: PublicResumeGenerationStatus;
    createdAt?: number;
    finalizeIdempotencyHash?: string;
  }): Promise<ResumeEntity> {
    const now = Date.now();
    const targetLanguage = dto.targetLanguage ?? 'pt';
    const data = finalizeResumeDataForPersistence(
      normalizeAtsResumeData(dto.data),
      targetLanguage,
    );
    const originalData = dto.originalData
      ? finalizeResumeDataForPersistence(
          normalizeAtsResumeData(dto.originalData),
          targetLanguage,
        )
      : undefined;
    const item: ResumeEntity = {
      id: dto.id ?? uuidv4(),
      candidateId: dto.candidateId,
      plan: dto.plan ?? 'PREMIUM',
      data,
      originalData,
      jobDescription: dto.jobDescription,
      targetLanguage,
      contentVersion: 1,
      pdfStatus: 'not_generated',
      docxStatus: 'not_generated',
      publicEditTokenHash: dto.publicEditTokenHash,
      publicEditTokenIssuedAt: dto.publicEditTokenIssuedAt,
      alignmentScore: dto.alignmentScore,
      generationStatus: dto.generationStatus,
      finalizeIdempotencyHash: dto.finalizeIdempotencyHash,
      ...(dto.attribution
        ? {
            attribution: dto.attribution,
            firstTouch: dto.attribution.firstTouch,
            lastTouch: dto.attribution.lastTouch,
            landingPage: dto.attribution.landingPage,
            referrer: dto.attribution.referrer,
          }
        : {}),
      createdAt: dto.createdAt ?? now,
      updatedAt: now,
    };

    await this.dynamoClient.send(
      new PutCommand({ TableName: this.tableName, Item: item }),
    );

    return item;
  }

  private buildStructuredResumeText(
    serializedData?: string,
    context?: PublicGenerationContext,
  ): string | undefined {
    if (!serializedData || context?.sourceType !== 'from_scratch') return undefined;

    let parsed: StructuredResumeData;
    try {
      const value: unknown = JSON.parse(serializedData);
      if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
      parsed = value as StructuredResumeData;
    } catch {
      throw new BadRequestException('structuredResumeData deve ser um JSON válido.');
    }

    const lines: string[] = [];
    const personalData = parsed.personalData;
    if (personalData?.fullName?.trim()) lines.push(`Nome: ${personalData.fullName.trim()}`);
    if (context.profession?.trim()) lines.push(`Profissão desejada: ${context.profession.trim()}`);
    if (personalData?.city?.trim()) lines.push(`Localização: ${personalData.city.trim()}`);
    if (personalData?.phone?.trim()) lines.push(`Telefone: ${personalData.phone.trim()}`);
    if (personalData?.linkedin?.trim()) lines.push(`LinkedIn: ${personalData.linkedin.trim()}`);
    const situationLabels: Record<string, string> = {
      working_change: 'trabalhando e buscando mudança',
      unemployed: 'sem trabalho atualmente',
      returning: 'retornando ao mercado',
      first_job: 'buscando o primeiro emprego',
    };
    const experienceLabels: Record<string, string> = {
      formal: 'carteira assinada',
      self_employed: 'trabalho por conta própria',
      odd_jobs: 'bicos e serviços',
      mixed: 'experiência formal e informal',
      new_area: 'ainda sem experiência na área',
    };
    if (context.situation) lines.push(`Situação profissional: ${situationLabels[context.situation] ?? context.situation}`);
    if (context.experienceType) lines.push(`Tipo de experiência: ${experienceLabels[context.experienceType] ?? context.experienceType}`);

    const experiences = Array.isArray(parsed.experiences) ? parsed.experiences : [];
    if (experiences.length > 0) {
      lines.push('EXPERIÊNCIA PROFISSIONAL');
      if (context.experienceType === 'self_employed' || context.experienceType === 'odd_jobs' || context.experienceType === 'mixed') {
        lines.push('Observação: as experiências abaixo podem ser autônomas, informais ou compostas por serviços. Apresente-as profissionalmente sem inventar vínculo empregatício.');
      }
      experiences.forEach((experience) => {
        const heading = [experience.role, experience.organization, experience.period]
          .map((part) => part?.trim())
          .filter((part): part is string => Boolean(part))
          .join(' — ');
        if (heading) lines.push(heading);
        if (experience.activities?.trim()) lines.push(experience.activities.trim());
      });
    }

    const education = Array.isArray(parsed.education) ? parsed.education : [];
    if (education.length > 0) {
      lines.push('FORMAÇÃO E CURSOS');
      education.forEach((item) => {
        const entry = [item.level, item.course, item.institution]
          .map((part) => part?.trim())
          .filter((part): part is string => Boolean(part))
          .join(' — ');
        if (entry) lines.push(`${entry}${item.status === 'in_progress' ? ' (em andamento)' : ''}`);
      });
    }

    const skills = Array.isArray(parsed.skills)
      ? parsed.skills.filter((skill): skill is string => typeof skill === 'string' && skill.trim().length > 0)
      : [];
    if (skills.length > 0) lines.push(`HABILIDADES\n${skills.map((skill) => `- ${skill.trim()}`).join('\n')}`);

    if (lines.length === 0) {
      throw new BadRequestException('Preencha pelo menos seus dados básicos ou uma experiência.');
    }

    return lines.join('\n');
  }

  async generatePublicResumeFromFileOrText(
    email: string,
    fileBuffer: Buffer | undefined,
    mimeType: string | undefined,
    rawText: string | undefined,
    jobDescription: string,
    targetLanguage: 'pt' | 'en' | 'es',
    selectedTemplate?: string,
    requestId?: string,
    consentGiven?: boolean,
    attributionInput?: string | AttributionSnapshot,
    extractionId?: string,
    extractionToken?: string,
    structuredResumeData?: string,
    context?: PublicGenerationContext,
    draftContext?: PublicDraftGenerationContext,
    providedResumeData?: Record<string, unknown>,
  ): Promise<{
    candidateId: string;
    resumeId: string;
    warnings: string[];
    analysis: {
      alignmentScore: number;
      improvements: Array<{ title: string; description: string }>;
      strengths: string[];
      attentionPoints: string[];
      recommendations: string[];
      resultSummary?: string;
    };
    publicEditToken: string;
    previewData: Record<string, unknown>;
    originalData?: Record<string, unknown>;
    access: PublicResumeAccess;
  }> {
    const totalStartedAt = Date.now();
    const structuredRawText = this.buildStructuredResumeText(structuredResumeData, context);
    const normalizedRawText = rawText?.trim() || structuredRawText;
    const normalizedJobDescription = jobDescription?.trim() || (
      context?.profession?.trim()
        ? `Atuação profissional desejada: ${context.profession.trim()}`
        : DEFAULT_PUBLIC_JOB_DESCRIPTION
    );
    const attribution = sanitizeAttributionSnapshot(attributionInput);

    const isImageFile = this.resumeExtractionsService.isImageMimeType(mimeType);

    if (!fileBuffer && !normalizedRawText && !providedResumeData) {
      throw new BadRequestException(
        'Forneça arquivo (PDF/DOCX/PNG/JPG) ou texto (rawText).',
      );
    }

    if (isImageFile && !normalizedRawText) {
      throw new BadRequestException(
        'Curriculos em imagem precisam de texto OCR enviado em rawText.',
      );
    }

    if (!normalizedJobDescription) {
      throw new BadRequestException(
        'jobDescription é obrigatório para otimização ATS.',
      );
    }

    const publicUserId = `anon_${email.trim().toLowerCase()}`;

    const trackResumeGenerationFailed = () => {
      this.monitoringService?.trackResumeFailed();
    };

    const sourceHash = providedResumeData
      ? 'provided-resume-data'
      :
      fileBuffer && mimeType && !isImageFile
        ? this.resumeExtractionsService.createSourceHashFromFile(fileBuffer)
        : this.resumeExtractionsService.createSourceHashFromText(
            normalizedRawText ?? '',
          );

    // QW-3: lookup de perfil e parse do documento em paralelo — são independentes
    const parseStartedAt = Date.now();
    const [profileResult, documentTextResult] = await Promise.allSettled([
      this.candidateProfilesService.getByUserId(publicUserId),
      (async (): Promise<string> => {
        try {
          if (providedResumeData) {
            return JSON.stringify(providedResumeData);
          }
          if (isImageFile && normalizedRawText) {
            return this.resumeParserService.parseFromText(normalizedRawText);
          }
          if (fileBuffer && mimeType) {
            return await this.resumeParserService.parseFromBuffer(fileBuffer, mimeType);
          } else if (normalizedRawText) {
            return this.resumeParserService.parseFromText(normalizedRawText);
          }
          throw new BadRequestException('Nenhum arquivo ou texto fornecido.');
        } catch (_error) {
          throw new BadRequestException(RESUME_PARSE_USER_ACTIONABLE_MESSAGE);
        }
      })(),
    ]);

    if (documentTextResult.status === 'rejected') {
      throw documentTextResult.reason;
    }

    const normalizedDocumentText = documentTextResult.value.trim();
    const parseMs = Date.now() - parseStartedAt;

    if (!normalizedDocumentText) {
      throw new BadRequestException('Falha ao extrair texto: documento vazio.');
    }

    // Resolve perfil — upsert se não existia
    let profile =
      profileResult.status === 'fulfilled' ? profileResult.value : null;
    if (!profile) {
      profile = await this.candidateProfilesService.upsertByUserId(publicUserId, {
        ...(attribution
          ? {
              attribution,
              firstTouch: attribution.firstTouch,
              lastTouch: attribution.lastTouch,
              landingPage: attribution.landingPage,
              referrer: attribution.referrer,
            }
          : {}),
      });
    }

    if (!profile) {
      throw new NotFoundException('Não foi possível criar perfil do candidato.');
    }

    try {
      const enforcedLanguage = targetLanguage;
      const extractionCacheKey = this.createExtractionCacheKey(
        normalizedDocumentText,
        enforcedLanguage,
      );
      const extractStartedAt = Date.now();
      const preExtractedResumeData =
        providedResumeData ??
        (await this.resumeExtractionsService.getReusableExtraction({
          id: extractionId,
          token: extractionToken,
          sourceHash,
          targetLanguage: enforcedLanguage,
        }));
      const cachedResumeData =
        preExtractedResumeData ?? this.getCachedExtraction(extractionCacheKey);
      const extractCacheHit = cachedResumeData !== undefined;
      const preExtractionHit = preExtractedResumeData !== null;
      let resumeData: Record<string, unknown>;

      if (cachedResumeData) {
        resumeData = cachedResumeData;
      } else {
        const extracted = await this.extractionAgent.extractFromDocumentText({
          candidateId: profile.id,
          sourcePdfKey: '',
          documentText: normalizedDocumentText,
        });
        const extractedResumeData = extracted.resumeData as unknown as Record<
          string,
          unknown
        >;
        resumeData = normalizeAtsResumeData(extractedResumeData, {
          preferredLang: enforcedLanguage,
        }) as Record<string, unknown>;
        this.cacheExtraction(extractionCacheKey, resumeData);
      }
      const extractMs = Date.now() - extractStartedAt;

      const currentTemplate = selectedTemplate?.trim() || 'harvard';
      (resumeData as Record<string, unknown>).template_key = currentTemplate;

      const optimizeStartedAt = Date.now();
      const optimized = await this.optimizationAgent.optimize({
        candidateId: profile.id,
        jobDescription: normalizedJobDescription,
        resumeData: resumeData as Record<string, unknown>,
        targetLanguage: enforcedLanguage,
        profileContext: {
          profession: context?.profession,
          situation: context?.situation,
          experienceType: context?.experienceType,
          sourceType: context?.sourceType,
        },
      });
      const optimizeMs = Date.now() - optimizeStartedAt;

      if (optimized.resumeData) {
        (optimized.resumeData as any).template_key = currentTemplate;
      }

      const factualWarnings = this.collectFactualWarnings(
        resumeData as Record<string, unknown>,
        optimized.resumeData as unknown as Record<string, unknown>,
      );

      // Generate a secure edit token for this public resume
      const publicEditToken =
        draftContext?.publicEditToken ?? crypto.randomBytes(32).toString('hex');
      const publicEditTokenHash =
        draftContext?.publicEditTokenHash ?? this.hashPublicEditToken(publicEditToken);
      const publicEditTokenIssuedAt =
        draftContext?.publicEditTokenIssuedAt ?? Date.now();
      const persistStartedAt = Date.now();

      // QW-1: persistência e sync de perfil em paralelo — são independentes
      const optData = optimized.resumeData as unknown as Record<string, any>;
      const [resume] = await Promise.all([
        this.createPublicResume({
          id: draftContext?.draftId,
          candidateId: profile.id,
          data: optimized.resumeData as unknown as Record<string, unknown>,
          originalData: resumeData as Record<string, unknown>,
          jobDescription: normalizedJobDescription,
          targetLanguage: enforcedLanguage,
          plan: draftContext ? 'FREE' : 'PREMIUM',
          publicEditTokenHash,
          publicEditTokenIssuedAt,
          alignmentScore: optimized.analysis.alignmentScore,
          attribution,
          generationStatus: draftContext ? 'COMPLETED' : undefined,
          createdAt: draftContext?.createdAt,
          finalizeIdempotencyHash: draftContext?.finalizeIdempotencyHash,
        }),
        this.candidateProfilesService.upsertByUserId(publicUserId, {
          name: optData.name || undefined,
          email: optData.email || email || undefined,
          phoneE164: optData.phone_e164 || optData.phone_display || undefined,
          location: optData.location || undefined,
          ...(attribution
            ? {
                attribution,
                firstTouch: attribution.firstTouch,
                lastTouch: attribution.lastTouch,
                landingPage: attribution.landingPage,
                referrer: attribution.referrer,
              }
            : {}),
        }).catch((profileError: unknown) => {
          this.logger.error(
            `Falha ao atualizar perfil do candidato com dados extraidos: ${profileError instanceof Error ? profileError.message : 'unknown'}`,
          );
        }),
      ]);

      // Track resume generation
      this.monitoringService?.trackResumeGenerated(
        enforcedLanguage,
        currentTemplate,
      );

      const warnings = [...optimized.warnings, ...factualWarnings];

      await this.analysisService.create({
        id: uuidv4(),
        resumeId: resume.id,
        candidateId: profile.id,
        alignmentScore: optimized.analysis.alignmentScore,
        improvements: optimized.analysis.improvements,
        strengths: optimized.analysis.strengths,
        attentionPoints: optimized.analysis.attentionPoints,
        recommendations: optimized.analysis.recommendations,
        resultSummary: optimized.analysis.resultSummary,
        language: enforcedLanguage,
        template: currentTemplate,
        creditsUsed: 1,
        createdAt: Date.now(),
      });

      const persistMs = Date.now() - persistStartedAt;
      this.logger.log(
        JSON.stringify({
          event: 'PUBLIC_RESUME_GENERATION_TIMING',
          parseMs,
          extractMs,
          optimizeMs,
          persistMs,
          totalMs: Date.now() - totalStartedAt,
          documentTextChars: normalizedDocumentText.length,
          jobDescriptionChars: normalizedJobDescription.length,
          candidateId: profile.id,
          targetLanguage: enforcedLanguage,
          extractCacheHit,
          preExtractionHit,
        }),
      );

      return {
        candidateId: profile.id,
        resumeId: resume.id,
        warnings,
        analysis: optimized.analysis,
        publicEditToken,
        previewData: resume.data,
        originalData: resume.originalData,
        access: await this.getPublicResumeAccessForResume(resume.id),
      };
    } catch (error) {
      trackResumeGenerationFailed();
      throw error;
    }
  }

  private createExtractionCacheKey(
    normalizedDocumentText: string,
    targetLanguage: 'pt' | 'en' | 'es',
  ): string {
    return crypto
      .createHash('sha256')
      .update(normalizedDocumentText)
      .update(targetLanguage)
      .digest('hex');
  }

  private getCachedExtraction(
    key: string,
  ): Record<string, unknown> | undefined {
    const entry = this.extractionCache.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= Date.now()) {
      this.extractionCache.delete(key);
      return undefined;
    }
    return structuredClone(entry.resumeData);
  }

  private cacheExtraction(key: string, resumeData: Record<string, unknown>): void {
    this.removeExpiredExtractionCacheEntries();
    if (this.extractionCache.size >= EXTRACTION_CACHE_MAX_ENTRIES) {
      const oldestKey = this.extractionCache.keys().next().value as string | undefined;
      if (oldestKey) this.extractionCache.delete(oldestKey);
    }
    this.extractionCache.set(key, {
      expiresAt: Date.now() + EXTRACTION_CACHE_TTL_MS,
      resumeData: structuredClone(resumeData),
    });
  }

  private removeExpiredExtractionCacheEntries(): void {
    const now = Date.now();
    for (const [key, entry] of this.extractionCache) {
      if (entry.expiresAt <= now) this.extractionCache.delete(key);
    }
  }



  async getPublicResume(
    id: string,
    publicEditToken?: string,
  ): Promise<{
    resumeId: string;
    candidateId: string;
    email: string;
    previewData: Record<string, unknown>;
    originalData?: Record<string, unknown>;
    analysis: Awaited<ReturnType<AnalysisService['getByResumeId']>> | null;
    access: PublicResumeAccess;
    jobDescription?: string;
    targetLanguage?: 'pt' | 'en' | 'es';
  }> {
    const resume = await this.assertPublicResumeAccess(id, publicEditToken);
    const profile = await this.candidateProfilesService.getById(resume.candidateId);
    if (!profile) {
      throw new NotFoundException('Candidate profile not found');
    }
    const publicUserId = typeof profile.userId === 'string' ? profile.userId.trim() : '';
    const email = this.normalizePublicEmail(publicUserId.slice('anon_'.length)) ?? '';

    let analysis: Awaited<ReturnType<AnalysisService['getByResumeId']>> | null = null;
    try {
      analysis = await this.analysisService.getByResumeId(id);
    } catch {
      // ignore
    }

    return {
      resumeId: resume.id,
      candidateId: resume.candidateId,
      email,
      previewData: resume.data,
      originalData: resume.originalData,
      analysis,
      access: await this.getPublicResumeAccessForResume(resume.id),
      jobDescription: resume.jobDescription,
      targetLanguage: resume.targetLanguage,
    };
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

  private readResumeTemplateKey(data: Record<string, unknown>): ResumeTemplateId {
    return resolveResumeTemplateId(data.template_key, 'harvard');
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
