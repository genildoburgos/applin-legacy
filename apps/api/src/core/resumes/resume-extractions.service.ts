import {
  BadRequestException,
  ForbiddenException,
  GoneException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  ResourceNotFoundException,
} from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import * as crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import {
  normalizeAtsResumeData,
} from '../../common/shared/resume-data-normalize';
import { ExtractionAgentService } from '../../infrastructure/ai/extraction-agent/extraction-agent.service';
import {
  ResumeParserService,
} from '../../infrastructure/renderer/services/resume-parser.service';
import { RESUME_PARSE_USER_ACTIONABLE_MESSAGE } from './resume-validation.constants';
import {
  ResumeExtractionEntity,
  ResumeExtractionSourceType,
  ResumeExtractionStatus,
} from './entities/resume-extraction.entity';
import type { ResumeExtractionSummary } from './entities/resume.entity';

export interface StartResumeExtractionInput {
  fileBuffer?: Buffer;
  mimeType?: string;
  rawText?: string;
  targetLanguage: 'pt' | 'en' | 'es';
  sourceLanguage?: 'pt' | 'en' | 'es';
  sourceType?: 'png' | 'jpg' | 'jpeg';
}

export interface StartResumeExtractionResponse {
  extractionId?: string;
  extractionToken?: string;
  status: 'processing' | 'failed';
}

interface ValidatedExtractionSource {
  sourceType: ResumeExtractionSourceType;
  sourceHash: string;
  documentTextFactory: () => Promise<string>;
}

const RESUME_EXTRACTION_TTL_MS = 24 * 60 * 60 * 1000;
const RESUME_EXTRACTION_WAIT_MS = 2500;
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
]);

@Injectable()
export class ResumeExtractionsService {
  private readonly tableName =
    process.env.TABLE_RESUME_EXTRACTIONS ?? 'applin-resume-extractions';
  private readonly logger = new Logger(ResumeExtractionsService.name);

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
    private readonly resumeParserService: ResumeParserService,
    private readonly extractionAgent: ExtractionAgentService,
  ) {}

  async start(input: StartResumeExtractionInput): Promise<StartResumeExtractionResponse> {
    const source = this.validateSource(input);
    const now = Date.now();
    const expiresAt = now + RESUME_EXTRACTION_TTL_MS;
    const id = uuidv4();
    const extractionToken = crypto.randomBytes(32).toString('hex');
    const entity: ResumeExtractionEntity = {
      id,
      tokenHash: this.hashToken(extractionToken),
      status: 'processing',
      sourceType: source.sourceType,
      sourceHash: source.sourceHash,
      sourceLanguage: input.sourceLanguage,
      targetLanguage: input.targetLanguage,
      createdAt: now,
      updatedAt: now,
      expiresAt,
      ttl: Math.floor(expiresAt / 1000),
    };

    try {
      await this.dynamoClient.send(
        new PutCommand({ TableName: this.tableName, Item: entity }),
      );
    } catch (error: unknown) {
      if (this.isMissingExtractionTableError(error)) {
        this.logger.warn(
          JSON.stringify({
            event: 'RESUME_PRE_EXTRACTION_DISABLED',
            reason: 'missing_dynamodb_table',
            tableName: this.tableName,
          }),
        );
        return { status: 'failed' };
      }
      throw error;
    }

    void this.processExtraction(
      id,
      source.documentTextFactory,
      input.targetLanguage,
    );

    return {
      extractionId: id,
      extractionToken,
      status: 'processing',
    };
  }

  async getPublicStatus(
    id: string,
    token?: string,
  ): Promise<{ status: ResumeExtractionStatus }> {
    const entity = await this.getAuthorizedExtraction(id, token);
    if (entity.expiresAt <= Date.now()) {
      return { status: 'expired' };
    }
    return { status: entity.status };
  }

  async getPublicSummary(id: string, token?: string): Promise<ResumeExtractionSummary> {
    const entity = await this.getAuthorizedExtraction(id, token);
    if (entity.expiresAt <= Date.now() || entity.status !== 'completed' || !entity.resumeData) {
      return {
        available: false,
        counts: { experiences: 0, education: 0, courses: 0, projects: 0 },
        skillGroups: [],
        missingFields: [],
        canEdit: false,
      };
    }

    const data = entity.resumeData;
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
      available: true,
      name: typeof data.name === 'string' ? data.name : undefined,
      latestExperience: latestExperience || undefined,
      counts: { experiences: experiences.length, education: education.length, courses: courses.length, projects: projects.length },
      skillGroups: skills.slice(0, 8),
      missingFields,
      canEdit: true,
    };
  }

  async getReusableExtraction(input: {
    id?: string;
    token?: string;
    sourceHash: string;
    targetLanguage: 'pt' | 'en' | 'es';
  }): Promise<Record<string, unknown> | null> {
    if (!input.id || !input.token) return null;

    let entity: ResumeExtractionEntity;
    try {
      entity = await this.getAuthorizedExtraction(input.id, input.token);
    } catch {
      return null;
    }

    if (entity.expiresAt <= Date.now()) {
      await this.markExpired(entity).catch(() => undefined);
      return null;
    }

    if (entity.status === 'processing') {
      await this.sleep(RESUME_EXTRACTION_WAIT_MS);
      try {
        entity = await this.getAuthorizedExtraction(input.id, input.token);
      } catch {
        return null;
      }
    }

    if (
      entity.status !== 'completed' ||
      entity.sourceHash !== input.sourceHash ||
      entity.targetLanguage !== input.targetLanguage ||
      !entity.resumeData
    ) {
      return null;
    }

    return structuredClone(entity.resumeData);
  }

  createSourceHashFromFile(buffer: Buffer): string {
    return crypto.createHash('sha256').update(buffer).digest('hex');
  }

  createSourceHashFromText(text: string): string {
    return crypto.createHash('sha256').update(text.trim()).digest('hex');
  }

  isImageMimeType(mimeType?: string): boolean {
    return mimeType === 'image/png' || mimeType === 'image/jpeg';
  }

  private validateSource(input: StartResumeExtractionInput): ValidatedExtractionSource {
    const normalizedRawText = input.rawText?.trim();

    if (input.fileBuffer && input.mimeType) {
      this.assertAllowedMimeType(input.mimeType);
      if (this.isImageMimeType(input.mimeType)) {
        throw new BadRequestException(
          'Curriculos em imagem devem ser enviados como rawText apos OCR no navegador.',
        );
      }

      const sourceType = this.resolveSourceType(input.mimeType, undefined);
      return {
        sourceType,
        sourceHash: this.createSourceHashFromFile(input.fileBuffer),
        documentTextFactory: () => this.parseFile(input.fileBuffer as Buffer, input.mimeType as string),
      };
    }

    if (normalizedRawText) {
      const sourceType = input.sourceType ?? 'doc';
      return {
        sourceType,
        sourceHash: this.createSourceHashFromText(normalizedRawText),
        documentTextFactory: () =>
          Promise.resolve(this.resumeParserService.parseFromText(normalizedRawText)),
      };
    }

    throw new BadRequestException('Forneca arquivo ou texto do curriculo.');
  }

  private async parseFile(buffer: Buffer, mimeType: string): Promise<string> {
    const startedAt = Date.now();
    try {
      return await this.resumeParserService.parseFromBuffer(buffer, mimeType);
    } catch {
      throw new BadRequestException(RESUME_PARSE_USER_ACTIONABLE_MESSAGE);
    } finally {
      this.logger.log(
        JSON.stringify({
          event: 'RESUME_PRE_EXTRACTION_PARSE_FINISHED',
          parseMs: Date.now() - startedAt,
        }),
      );
    }
  }

  private async processExtraction(
    id: string,
    documentTextFactory: () => Promise<string>,
    targetLanguage: 'pt' | 'en' | 'es',
  ): Promise<void> {
    const parseStartedAt = Date.now();
    try {
      const documentText = (await documentTextFactory()).trim();
      const parseMs = Date.now() - parseStartedAt;
      if (!documentText) {
        throw new BadRequestException('Documento vazio.');
      }

      const extractStartedAt = Date.now();
      const extracted = await this.extractionAgent.extractFromDocumentText({
        candidateId: id,
        sourcePdfKey: '',
        documentText,
      });
      const extractMs = Date.now() - extractStartedAt;
      const resumeData = normalizeAtsResumeData(
        extracted.resumeData as unknown as Record<string, unknown>,
        { preferredLang: targetLanguage },
      ) as Record<string, unknown>;

      await this.dynamoClient.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { id },
          UpdateExpression:
            'SET #status = :status, resumeData = :resumeData, parseMs = :parseMs, extractMs = :extractMs, updatedAt = :updatedAt',
          ExpressionAttributeNames: { '#status': 'status' },
          ExpressionAttributeValues: {
            ':status': 'completed',
            ':resumeData': resumeData,
            ':parseMs': parseMs,
            ':extractMs': extractMs,
            ':updatedAt': Date.now(),
          },
        }),
      );
    } catch (error: unknown) {
      await this.dynamoClient.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { id },
          UpdateExpression:
            'SET #status = :status, failureType = :failureType, failureMessage = :failureMessage, updatedAt = :updatedAt',
          ExpressionAttributeNames: { '#status': 'status' },
          ExpressionAttributeValues: {
            ':status': 'failed',
            ':failureType': error instanceof BadRequestException ? 'parse_or_extract' : 'unknown',
            ':failureMessage': error instanceof Error ? error.message : 'Falha na pre-extracao.',
            ':updatedAt': Date.now(),
          },
        }),
      );
    }
  }

  private async getAuthorizedExtraction(
    id: string,
    token?: string,
  ): Promise<ResumeExtractionEntity> {
    if (!token?.trim()) {
      throw new ForbiddenException('Token de extracao ausente.');
    }

    const result = await this.dynamoClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { id },
      }),
    );

    if (!result.Item) {
      throw new NotFoundException('Extracao nao encontrada.');
    }

    const entity = result.Item as ResumeExtractionEntity;
    if (entity.tokenHash !== this.hashToken(token.trim())) {
      throw new ForbiddenException('Token de extracao invalido.');
    }

    if (entity.expiresAt <= Date.now()) {
      await this.markExpired(entity).catch(() => undefined);
      throw new GoneException('Extracao expirada.');
    }

    return entity;
  }

  private async markExpired(entity: ResumeExtractionEntity): Promise<void> {
    if (entity.status === 'expired') return;
    await this.dynamoClient.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: { id: entity.id },
        UpdateExpression: 'SET #status = :status, updatedAt = :updatedAt',
        ExpressionAttributeNames: { '#status': 'status' },
        ExpressionAttributeValues: {
          ':status': 'expired',
          ':updatedAt': Date.now(),
        },
      }),
    );
  }

  private assertAllowedMimeType(mimeType: string): void {
    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      throw new BadRequestException('Formato de curriculo nao suportado.');
    }
  }

  private resolveSourceType(
    mimeType: string,
    fallback?: ResumeExtractionSourceType,
  ): ResumeExtractionSourceType {
    if (mimeType === 'application/pdf') return 'pdf';
    if (mimeType === 'application/msword') return 'doc';
    if (
      mimeType ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      return 'docx';
    }
    if (mimeType === 'image/png') return 'png';
    if (mimeType === 'image/jpeg') return 'jpg';
    return fallback ?? 'doc';
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private isMissingExtractionTableError(error: unknown): boolean {
    return (
      error instanceof ResourceNotFoundException ||
      (typeof error === 'object' &&
        error !== null &&
        'name' in error &&
        (error as { name?: string }).name === 'ResourceNotFoundException')
    );
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
