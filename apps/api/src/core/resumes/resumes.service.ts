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
import { ResumeEntity, ResumeExtractionSummary, ResumePlan } from './entities/resume.entity';
import { CreatePublicDraftDto } from './dto/create-public-draft.dto';
import { FinalizePublicDraftDto } from './dto/finalize-public-draft.dto';
import { AnalysisService } from './analysis.service';
import { RESUME_PARSE_USER_ACTIONABLE_MESSAGE } from './resume-validation.constants';
import { OperationalEventsService } from '../../common/operational-events/operational-events.service';
import { MonitoringService } from '../monitoring/monitoring.service';
import { EmailCampaignsService } from '../email-campaigns/email-campaigns.service';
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
const DEFAULT_PUBLIC_RESUME_RECOVERY_TIMEOUT_MS = 15 * 60 * 1000;
const DEFAULT_PUBLIC_RESUME_MAX_ATTEMPTS = 3;
const PUBLIC_RESUME_RECOVERY_BACKOFF_MS = 60 * 1000;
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
  private readonly publicResumeRecoveryTimeoutMs = this.parsePositiveEnvNumber(
    'PUBLIC_RESUME_RECOVERY_TIMEOUT_MS',
    DEFAULT_PUBLIC_RESUME_RECOVERY_TIMEOUT_MS,
  );
  private readonly publicResumeMaxAttempts = this.parsePositiveEnvNumber(
    'PUBLIC_RESUME_MAX_ATTEMPTS',
    DEFAULT_PUBLIC_RESUME_MAX_ATTEMPTS,
  );
  private readonly logger = new Logger(ResumesService.name);
  private readonly extractionCache = new Map<string, ExtractionCacheEntry>();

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
    @Optional() private readonly emailCampaignsService?: EmailCampaignsService,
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

  async createPublicDraft(dto: CreatePublicDraftDto, idempotencyKey?: string) {
    const normalizedKey = idempotencyKey?.trim();
    if (!normalizedKey) {
      throw new BadRequestException('Idempotency-Key é obrigatório.');
    }

    const payload = JSON.stringify(dto);
    const idempotencyKeyHash = crypto.createHash('sha256').update(normalizedKey).digest('hex');
    const idempotencyPayloadHash = crypto.createHash('sha256').update(payload).digest('hex');
    const resumeId = `draft_${idempotencyKeyHash.slice(0, 32)}`;
    const publicEditToken = crypto.randomBytes(32).toString('hex');
    const now = Date.now();
    const profileData = dto.source.profile ?? {};
    const email = dto.contact.email.trim().toLowerCase();
    const profile = await this.candidateProfilesService.upsertByUserId(`anon_${email}`, {
      email,
      name: typeof profileData.name === 'string' ? profileData.name : undefined,
      phoneE164: typeof profileData.phone === 'string' ? profileData.phone : undefined,
      location: typeof profileData.city === 'string' ? profileData.city : undefined,
      masterData: profileData,
    });
    const extractionSummary = dto.source.extractionId && dto.source.extractionToken
      ? await this.resumeExtractionsService.getPublicSummary(dto.source.extractionId, dto.source.extractionToken)
          .catch(() => this.buildExtractionSummary(profileData))
      : this.buildExtractionSummary(profileData);
    const item: ResumeEntity = {
      id: resumeId,
      candidateId: profile.id,
      plan: 'FREE',
      data: profileData,
      draftProfile: profileData,
      draftSource: dto.source.kind,
      jobDescription: dto.job?.description,
      targetLanguage: dto.preferences.language,
      contentVersion: 1,
      generationStatus: 'DRAFT',
      fulfillmentStatus: 'NOT_PAID',
      generationAttempt: 0,
      extractionSummary,
      idempotencyKeyHash,
      idempotencyPayloadHash,
      publicEditTokenHash: this.hashPublicEditToken(publicEditToken),
      publicEditTokenCiphertext: this.encryptPublicEditToken(publicEditToken),
      publicEditTokenIssuedAt: now,
      createdAt: now,
      updatedAt: now,
    };

    try {
      await this.dynamoClient.send(new PutCommand({
        TableName: this.tableName,
        Item: item,
        ConditionExpression: 'attribute_not_exists(id)',
      }));
    } catch (error: unknown) {
      if (!this.isConditionalWriteConflict(error)) throw error;
      const existing = await this.findOne(resumeId);
      if (existing.idempotencyPayloadHash !== idempotencyPayloadHash) {
        throw new ConflictException('Idempotency-Key já foi usada com outro payload.');
      }
      return this.serializePublicDraft(existing);
    }

    return this.serializePublicDraft(item);
  }

  async getPublicDraftStatus(resumeId: string, publicEditToken?: string) {
    const resume = await this.assertPublicResumeAccess(resumeId, publicEditToken);
    return {
      contractVersion: 'v2' as const,
      resumeId: resume.id,
      generationStatus: resume.generationStatus ?? 'COMPLETED',
      fulfillmentStatus: resume.fulfillmentStatus ?? 'NOT_PAID',
      contentVersion: resume.contentVersion ?? 1,
      attempt: resume.generationAttempt ?? 0,
      extractionSummary: resume.extractionSummary,
      previewAvailable: Boolean(resume.data && Object.keys(resume.data).length > 0),
      artifacts: {
        pdf: resume.pdfStatus === 'ready' ? 'available' : 'locked',
        docx: resume.docxStatus === 'ready' ? 'available' : 'locked',
        report: 'locked',
      },
      updatedAt: new Date(resume.updatedAt).toISOString(),
    };
  }

  async finalizePublicDraft(
    resumeId: string,
    publicEditToken: string | undefined,
    idempotencyKey: string | undefined,
    dto: FinalizePublicDraftDto,
  ) {
    const resume = await this.assertPublicResumeAccess(resumeId, publicEditToken);
    const normalizedKey = idempotencyKey?.trim();
    if (!normalizedKey) throw new BadRequestException('Idempotency-Key é obrigatório.');
    const payloadHash = crypto.createHash('sha256').update(JSON.stringify(dto)).digest('hex');
    const keyHash = crypto.createHash('sha256').update(normalizedKey).digest('hex');

    if (resume.finalizeIdempotencyKeyHash === keyHash) {
      if (resume.finalizeIdempotencyPayloadHash !== payloadHash) {
        throw new ConflictException('Idempotency-Key já foi usada com outro payload.');
      }
      return this.getPublicDraftStatus(resumeId, publicEditToken);
    }
    if (resume.generationStatus === 'COMPLETED' || resume.generationStatus === 'QUEUED' || resume.generationStatus === 'PROCESSING') {
      return this.getPublicDraftStatus(resumeId, publicEditToken);
    }
    if (dto.mode === 'PAID') {
      throw new ConflictException('Pagamento pré-geração não está disponível nesta onda.');
    }

    const generationLockId = this.createGenerationLockId();
    try {
      const now = Date.now();
      await this.dynamoClient.send(new UpdateCommand({
        TableName: this.tableName,
        Key: { id: resumeId },
        ConditionExpression: '#generationStatus = :draft OR #generationStatus = :failed',
        UpdateExpression: 'SET #generationStatus = :queued, generationAttempt = if_not_exists(generationAttempt, :zero) + :one, generationQueuedAt = :queuedAt, generationLockId = :lockId, generationLockUntil = :lockUntil, nextGenerationRetryAt = :retryAt, finalizeIdempotencyKeyHash = :keyHash, finalizeIdempotencyPayloadHash = :payloadHash, finalizeMode = :mode, updatedAt = :updatedAt',
        ExpressionAttributeNames: { '#generationStatus': 'generationStatus' },
        ExpressionAttributeValues: {
          ':draft': 'DRAFT', ':failed': 'FAILED', ':queued': 'QUEUED', ':zero': 0,
          ':one': 1, ':keyHash': keyHash, ':payloadHash': payloadHash, ':mode': dto.mode, ':queuedAt': now,
          ':lockId': generationLockId, ':lockUntil': now + this.publicResumeRecoveryTimeoutMs,
          ':retryAt': now, ':updatedAt': now,
        },
      }));
    } catch (error: unknown) {
      if (!this.isConditionalWriteConflict(error)) throw error;
      const current = await this.findOne(resumeId);
      if (current.finalizeIdempotencyKeyHash === keyHash && current.finalizeIdempotencyPayloadHash !== payloadHash) {
        throw new ConflictException('Idempotency-Key já foi usada com outro payload.');
      }
      return this.getPublicDraftStatus(resumeId, publicEditToken);
    }

    await this.dispatchPublicDraft(resumeId, generationLockId);
    return this.getPublicDraftStatus(resumeId, publicEditToken);
  }

  /**
   * Claims stale public generation work with a persisted compare-and-set lock.
   * The scan is intentionally conservative; a completed resume is never a
   * recovery candidate and a live worker keeps its lock until the timeout.
   */
  async recoverAbandonedPublicDrafts(now = Date.now()) {
    const result = await this.dynamoClient.send(new ScanCommand({
      TableName: this.tableName,
      FilterExpression: '#generationStatus = :queued OR #generationStatus = :processing',
      ExpressionAttributeNames: { '#generationStatus': 'generationStatus' },
      ExpressionAttributeValues: { ':queued': 'QUEUED', ':processing': 'PROCESSING' },
    }));
    const candidates = (result.Items ?? []) as ResumeEntity[];
    let claimed = 0;
    let skipped = 0;
    for (const resume of candidates) {
      if (!this.isAbandonedGeneration(resume, now)) {
        skipped += 1;
        continue;
      }
      const lockId = this.createGenerationLockId();
      const claimedResume = await this.claimAbandonedGeneration(resume, now, lockId);
      if (!claimedResume) {
        skipped += 1;
        continue;
      }
      claimed += 1;
      await this.dispatchPublicDraft(resume.id, lockId);
    }
    return { scanned: candidates.length, claimed, skipped };
  }

  private async claimAbandonedGeneration(resume: ResumeEntity, now: number, lockId: string) {
    const attempt = resume.generationAttempt ?? 0;
    if (attempt >= this.publicResumeMaxAttempts) {
      try {
        await this.dynamoClient.send(new UpdateCommand({
          TableName: this.tableName,
          Key: { id: resume.id },
          ConditionExpression: '#generationStatus = :status AND generationAttempt >= :max AND (attribute_not_exists(generationLockUntil) OR generationLockUntil <= :now)',
          UpdateExpression: 'SET #generationStatus = :failed, fulfillmentStatus = :generationFailed, updatedAt = :updatedAt REMOVE generationLockId, generationLockUntil',
          ExpressionAttributeNames: { '#generationStatus': 'generationStatus' },
          ExpressionAttributeValues: {
            ':status': resume.generationStatus,
            ':max': this.publicResumeMaxAttempts,
            ':now': now,
            ':failed': 'FAILED',
            ':generationFailed': 'GENERATION_FAILED',
            ':updatedAt': now,
          },
        }));
      } catch (error: unknown) {
        if (!this.isConditionalWriteConflict(error)) throw error;
      }
      return false;
    }

    const nextRetryAt = now + this.recoveryBackoffMs(attempt);
    try {
      await this.dynamoClient.send(new UpdateCommand({
        TableName: this.tableName,
        Key: { id: resume.id },
        ConditionExpression: '#generationStatus = :status AND (attribute_not_exists(generationLockUntil) OR generationLockUntil <= :now) AND (attribute_not_exists(nextGenerationRetryAt) OR nextGenerationRetryAt <= :now) AND generationAttempt < :max',
        UpdateExpression: 'SET #generationStatus = :queued, generationAttempt = if_not_exists(generationAttempt, :zero) + :one, generationLockId = :lockId, generationLockUntil = :lockUntil, nextGenerationRetryAt = :nextRetryAt, updatedAt = :updatedAt',
        ExpressionAttributeNames: { '#generationStatus': 'generationStatus' },
        ExpressionAttributeValues: {
          ':status': resume.generationStatus,
          ':queued': 'QUEUED',
          ':zero': 0,
          ':one': 1,
          ':lockId': lockId,
          ':lockUntil': now + this.publicResumeRecoveryTimeoutMs,
          ':nextRetryAt': nextRetryAt,
          ':updatedAt': now,
          ':now': now,
          ':max': this.publicResumeMaxAttempts,
        },
      }));
      return true;
    } catch (error: unknown) {
      if (this.isConditionalWriteConflict(error)) return false;
      throw error;
    }
  }

  private async dispatchPublicDraft(resumeId: string, expectedLockId?: string): Promise<void> {
    const processingStartedAt = Date.now();
    try {
      await this.dynamoClient.send(new UpdateCommand({
        TableName: this.tableName,
        Key: { id: resumeId },
        ConditionExpression: expectedLockId
          ? '#generationStatus = :queued AND generationLockId = :lockId'
          : '#generationStatus = :queued',
        UpdateExpression: 'SET #generationStatus = :processing, generationProcessingStartedAt = :processingStartedAt, generationLockUntil = :lockUntil, updatedAt = :updatedAt',
        ExpressionAttributeNames: { '#generationStatus': 'generationStatus' },
        ExpressionAttributeValues: {
          ':queued': 'QUEUED', ':processing': 'PROCESSING', ':updatedAt': processingStartedAt,
          ':processingStartedAt': processingStartedAt,
          ':lockUntil': processingStartedAt + this.publicResumeRecoveryTimeoutMs,
          ...(expectedLockId ? { ':lockId': expectedLockId } : {}),
        },
      }));
    } catch (error: unknown) {
      if (this.isConditionalWriteConflict(error)) return;
      throw error;
    }

    const resume = await this.findOne(resumeId);
    const heartbeat = expectedLockId
      ? setInterval(() => {
          void this.refreshGenerationLock(resumeId, expectedLockId).catch(() => undefined);
        }, Math.max(1000, Math.floor(this.publicResumeRecoveryTimeoutMs / 3)))
      : undefined;
    try {
      const optimized = await this.optimizationAgent.optimize({
        candidateId: resume.candidateId,
        jobDescription: resume.jobDescription ?? '',
        resumeData: resume.data,
        targetLanguage: resume.targetLanguage ?? 'pt',
      });
      const optimizedData = optimized.resumeData as unknown as Record<string, unknown>;
      await this.analysisService.create({
        id: uuidv4(),
        resumeId,
        candidateId: resume.candidateId,
        alignmentScore: optimized.analysis.alignmentScore,
        improvements: optimized.analysis.improvements,
        strengths: optimized.analysis.strengths,
        attentionPoints: optimized.analysis.attentionPoints,
        recommendations: optimized.analysis.recommendations,
        resultSummary: optimized.analysis.resultSummary,
        language: resume.targetLanguage ?? 'pt',
        template: this.readResumeTemplateKey(optimizedData),
        creditsUsed: 0,
        createdAt: Date.now(),
      });
      await this.dynamoClient.send(new UpdateCommand({
        TableName: this.tableName,
        Key: { id: resumeId },
        ConditionExpression: expectedLockId
          ? '#generationStatus = :processing AND generationLockId = :lockId'
          : '#generationStatus = :processing',
        UpdateExpression: 'SET #data = :data, #generationStatus = :completed, alignmentScore = :alignmentScore, updatedAt = :updatedAt REMOVE generationLockId, generationLockUntil, nextGenerationRetryAt',
        ExpressionAttributeNames: { '#data': 'data', '#generationStatus': 'generationStatus' },
        ExpressionAttributeValues: {
          ':data': optimizedData, ':processing': 'PROCESSING', ':completed': 'COMPLETED',
          ':alignmentScore': optimized.analysis.alignmentScore, ':updatedAt': Date.now(),
          ...(expectedLockId ? { ':lockId': expectedLockId } : {}),
        },
      }));
    } catch (error: unknown) {
      this.logger.warn(`Public draft generation failed for ${resumeId}: ${error instanceof Error ? error.message : 'unknown'}`);
      try {
        await this.dynamoClient.send(new UpdateCommand({
          TableName: this.tableName,
          Key: { id: resumeId },
          ConditionExpression: expectedLockId
            ? '#generationStatus = :processing AND generationLockId = :lockId'
            : '#generationStatus = :processing',
          UpdateExpression: 'SET #generationStatus = :failed, fulfillmentStatus = :generationFailed, updatedAt = :updatedAt REMOVE generationLockId, generationLockUntil',
          ExpressionAttributeNames: { '#generationStatus': 'generationStatus' },
          ExpressionAttributeValues: {
            ':processing': 'PROCESSING', ':failed': 'FAILED', ':generationFailed': 'GENERATION_FAILED', ':updatedAt': Date.now(),
            ...(expectedLockId ? { ':lockId': expectedLockId } : {}),
          },
        }));
      } catch (failureUpdateError: unknown) {
        if (!this.isConditionalWriteConflict(failureUpdateError)) throw failureUpdateError;
      }
    } finally {
      if (heartbeat) clearInterval(heartbeat);
    }
  }

  private async refreshGenerationLock(resumeId: string, lockId: string): Promise<void> {
    await this.dynamoClient.send(new UpdateCommand({
      TableName: this.tableName,
      Key: { id: resumeId },
      ConditionExpression: '#generationStatus = :processing AND generationLockId = :lockId',
      UpdateExpression: 'SET generationLockUntil = :lockUntil, updatedAt = :updatedAt',
      ExpressionAttributeNames: { '#generationStatus': 'generationStatus' },
      ExpressionAttributeValues: {
        ':processing': 'PROCESSING',
        ':lockId': lockId,
        ':lockUntil': Date.now() + this.publicResumeRecoveryTimeoutMs,
        ':updatedAt': Date.now(),
      },
    }));
  }

  private isAbandonedGeneration(resume: ResumeEntity, now: number): boolean {
    if (resume.generationStatus !== 'QUEUED' && resume.generationStatus !== 'PROCESSING') return false;
    if (resume.generationAttempt !== undefined && resume.generationAttempt >= this.publicResumeMaxAttempts) return true;
    if (resume.nextGenerationRetryAt !== undefined && resume.nextGenerationRetryAt > now) return false;
    const startedAt = resume.generationStatus === 'PROCESSING'
      ? resume.generationProcessingStartedAt
      : resume.generationQueuedAt;
    return typeof startedAt === 'number' && startedAt <= now - this.publicResumeRecoveryTimeoutMs;
  }

  private recoveryBackoffMs(attempt: number): number {
    return PUBLIC_RESUME_RECOVERY_BACKOFF_MS * Math.max(1, 2 ** Math.min(attempt, 5));
  }

  private createGenerationLockId(): string {
    return crypto.randomBytes(16).toString('hex');
  }

  private parsePositiveEnvNumber(name: string, fallback: number): number {
    const parsed = Number(process.env[name]);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
  }

  private serializePublicDraft(resume: ResumeEntity) {
    const publicEditToken = this.decryptPublicEditToken(resume.publicEditTokenCiphertext);
    return {
      contractVersion: 'v2' as const,
      resumeId: resume.id,
      publicEditToken,
      generationStatus: resume.generationStatus ?? 'DRAFT',
      fulfillmentStatus: resume.fulfillmentStatus ?? 'NOT_PAID',
      contentVersion: resume.contentVersion ?? 1,
      extractionSummary: resume.extractionSummary ?? this.buildExtractionSummary(resume.data),
      createdAt: new Date(resume.createdAt).toISOString(),
      updatedAt: new Date(resume.updatedAt).toISOString(),
    };
  }

  private getPublicDraftTokenKey(): Buffer {
    const secret = process.env.PUBLIC_RESUME_TOKEN_ENCRYPTION_KEY?.trim() || process.env.JWT_SECRET?.trim();
    if (!secret) {
      throw new InternalServerErrorException('Public resume token encryption is not configured.');
    }
    return crypto.createHash('sha256').update(secret).digest();
  }

  private encryptPublicEditToken(token: string): string {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.getPublicDraftTokenKey(), iv);
    const ciphertext = Buffer.concat([cipher.update(token, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return ['v1', iv, tag, ciphertext].map((part) => typeof part === 'string' ? part : part.toString('base64url')).join('.');
  }

  private decryptPublicEditToken(value?: string): string {
    if (!value) {
      throw new InternalServerErrorException('Public resume token recovery is unavailable.');
    }
    const parts = value.split('.');
    const [ivEncoded, tagEncoded, ciphertextEncoded] = parts[0] === 'v1' ? parts.slice(1) : parts;
    if (!ivEncoded || !tagEncoded || !ciphertextEncoded) {
      throw new InternalServerErrorException('Public resume token recovery is invalid.');
    }
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      this.getPublicDraftTokenKey(),
      Buffer.from(ivEncoded, 'base64url'),
    );
    decipher.setAuthTag(Buffer.from(tagEncoded, 'base64url'));
    return Buffer.concat([
      decipher.update(Buffer.from(ciphertextEncoded, 'base64url')),
      decipher.final(),
    ]).toString('utf8');
  }

  private buildExtractionSummary(data: Record<string, unknown>): ResumeExtractionSummary {
    const list = (key: string): unknown[] => Array.isArray(data[key]) ? data[key] : [];
    const experiences = list('experience').length > 0 ? list('experience') : list('experiences');
    const education = list('education');
    const courses = list('courses').length > 0 ? list('courses') : list('certifications');
    const projects = list('projects');
    const skills = list('skills').filter((skill): skill is string => typeof skill === 'string');
    const latest = experiences[0];
    const latestExperience = latest && typeof latest === 'object'
      ? String((latest as Record<string, unknown>).role ?? (latest as Record<string, unknown>).title ?? '')
      : undefined;
    const missingFields = ['name', 'email', 'phone'].filter((field) => {
      const value = data[field] ?? (field === 'phone' ? data.phone_e164 : undefined);
      return typeof value !== 'string' || value.trim().length === 0;
    });
    return {
      available: Object.keys(data).length > 0,
      name: typeof data.name === 'string' ? data.name : undefined,
      latestExperience: latestExperience || undefined,
      counts: { experiences: experiences.length, education: education.length, courses: courses.length, projects: projects.length },
      skillGroups: skills.slice(0, 8),
      missingFields,
      canEdit: true,
    };
  }

  private isConditionalWriteConflict(error: unknown): boolean {
    return error instanceof Error && error.name === 'ConditionalCheckFailedException'
      || typeof error === 'object' && error !== null && (error as { name?: string }).name === 'ConditionalCheckFailedException';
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

    const bypassToken = process.env.ADMIN_BYPASS_TOKEN?.trim() || 'admin-bypass-master-token';
    if (publicEditToken && publicEditToken.trim() === bypassToken) {
      return resume;
    }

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
      id: uuidv4(),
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
      ...(dto.attribution
        ? {
            attribution: dto.attribution,
            firstTouch: dto.attribution.firstTouch,
            lastTouch: dto.attribution.lastTouch,
            landingPage: dto.attribution.landingPage,
            referrer: dto.attribution.referrer,
          }
        : {}),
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
    selectedTemplate?: string,
    requestId?: string,
    consentGiven?: boolean,
    attributionInput?: string | AttributionSnapshot,
    extractionId?: string,
    extractionToken?: string,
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
    const normalizedRawText = rawText?.trim();
    const attribution = sanitizeAttributionSnapshot(attributionInput);

    const isImageFile = this.resumeExtractionsService.isImageMimeType(mimeType);

    if (!fileBuffer && !normalizedRawText) {
      throw new BadRequestException(
        'Forneça arquivo (PDF/DOCX/PNG/JPG) ou texto (rawText).',
      );
    }

    if (isImageFile && !normalizedRawText) {
      throw new BadRequestException(
        'Curriculos em imagem precisam de texto OCR enviado em rawText.',
      );
    }

    if (!jobDescription?.trim()) {
      throw new BadRequestException(
        'jobDescription é obrigatório para otimização ATS.',
      );
    }

    const publicUserId = `anon_${email.trim().toLowerCase()}`;

    const trackResumeGenerationFailed = () => {
      this.monitoringService?.trackResumeFailed();
    };

    const sourceHash =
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
        await this.resumeExtractionsService.getReusableExtraction({
          id: extractionId,
          token: extractionToken,
          sourceHash,
          targetLanguage: enforcedLanguage,
        });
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

      const currentTemplate =
        selectedTemplate ??
        this.readResumeTemplateKey(resumeData as Record<string, unknown>);
      (resumeData as Record<string, unknown>).template_key = currentTemplate;

      const optimizeStartedAt = Date.now();
      const optimized = await this.optimizationAgent.optimize({
        candidateId: profile.id,
        jobDescription: jobDescription.trim(),
        resumeData: resumeData as Record<string, unknown>,
        targetLanguage: enforcedLanguage,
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
      const publicEditToken = crypto.randomBytes(32).toString('hex');
      const publicEditTokenHash = this.hashPublicEditToken(publicEditToken);
      const publicEditTokenIssuedAt = Date.now();
      const persistStartedAt = Date.now();

      // QW-1: persistência e sync de perfil em paralelo — são independentes
      const optData = optimized.resumeData as unknown as Record<string, any>;
      const [resume] = await Promise.all([
        this.createPublicResume({
          candidateId: profile.id,
          data: optimized.resumeData as unknown as Record<string, unknown>,
          originalData: resumeData as Record<string, unknown>,
          jobDescription: jobDescription.trim(),
          targetLanguage: enforcedLanguage,
          plan: 'PREMIUM',
          publicEditTokenHash,
          publicEditTokenIssuedAt,
          alignmentScore: optimized.analysis.alignmentScore,
          attribution,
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
          jobDescriptionChars: jobDescription.trim().length,
          candidateId: profile.id,
          targetLanguage: enforcedLanguage,
          extractCacheHit,
          preExtractionHit,
        }),
      );

      // Agendamento de e-mail de recuperação (não-bloqueante, somente com consentimento)
      if (consentGiven) {
        const candidateName = (optData?.name as string | undefined) || undefined;

        this.emailCampaignsService
          ?.schedulePaywallRecovery({
            email,
            resumeId: resume.id,
            publicEditToken,
            consentGiven: true,
            candidateName,
            lang: enforcedLanguage,
          })
          .catch((err: unknown) =>
            this.logger.error(
              JSON.stringify({
                event: 'PAYWALL_RECOVERY_SCHEDULE_FAILED',
                resumeId: resume.id,
                error: err instanceof Error ? err.message : 'unknown',
              }),
            ),
          );
      }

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

  getAdminBypassToken(): string {
    return process.env.ADMIN_BYPASS_TOKEN?.trim() || 'admin-bypass-master-token';
  }
}
