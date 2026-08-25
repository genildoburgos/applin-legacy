import { Inject, Injectable, NotFoundException, Logger } from '@nestjs/common';
import { DynamoDBDocumentClient, GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';

export interface KitCandidateContext {
  resumeId: string;
  email?: string;
  candidateData: Record<string, unknown>;
  jobDescription: string | null;
  targetLanguage: 'pt' | 'en' | 'es';
  pdfKey?: string;
  docxKey?: string;
  contentVersion: number;
}

export interface ResumeSnapshotRecord {
  id: string;
  email?: string;
  data?: Record<string, unknown>;
  jobDescription?: string | null;
  targetLanguage?: 'pt' | 'en' | 'es';
  contentVersion?: number;
  pdfKey?: string;
  docxKey?: string;
  pdfTemplate?: string;
  pdfVersion?: string;
  pdfHash?: string;
  pdfStatus?: string;
  docxTemplate?: string;
  docxVersion?: string;
  docxHash?: string;
  docxStatus?: string;
}

/**
 * Candidate and resume snapshot boundary for kits and renderers.
 */
@Injectable()
export class KitCandidateService {
  private readonly logger = new Logger(KitCandidateService.name);
  private readonly tableName = process.env.TABLE_RESUMES ?? 'applin-resumes';

  constructor(
    @Inject('DYNAMO_CLIENT') private readonly client: DynamoDBDocumentClient,
  ) {}

  async getContext(
    resumeId: string,
    fallbackJobDescription?: string | null,
  ): Promise<KitCandidateContext> {
    const resume = await this.getResume(resumeId);

    return {
      resumeId: resume.id,
      email: resume.email,
      candidateData: resume.data ?? {},
      jobDescription: resume.jobDescription ?? fallbackJobDescription ?? null,
      targetLanguage: resume.targetLanguage ?? 'pt',
      pdfKey: resume.pdfKey,
      docxKey: resume.docxKey,
      contentVersion: resume.contentVersion ?? 1,
    };
  }

  async getResume(resumeId: string): Promise<ResumeSnapshotRecord> {
    const result = await this.client.send(
      new GetCommand({ TableName: this.tableName, Key: { id: resumeId } }),
    );
    const resume = result.Item as ResumeSnapshotRecord | undefined;

    if (!resume) {
      throw new NotFoundException(`Resume with id "${resumeId}" not found`);
    }

    return resume;
  }

  async attachGeneratedPdf(
    resumeId: string,
    payload: {
      pdfKey: string;
      templateId: string;
      version: string;
      pdfHash: string;
    },
  ): Promise<void> {
    await this.client.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: { id: resumeId },
        UpdateExpression:
          'SET pdfKey = :pdfKey, pdfTemplate = :templateId, pdfVersion = :version, pdfHash = :hash, pdfStatus = :status, pdfGeneratedAt = :now, updatedAt = :now',
        ExpressionAttributeValues: {
          ':pdfKey': payload.pdfKey,
          ':templateId': payload.templateId,
          ':version': payload.version,
          ':hash': payload.pdfHash,
          ':status': 'ready',
          ':now': Date.now(),
        },
      }),
    );
  }

  async attachGeneratedDocx(
    resumeId: string,
    payload: {
      docxKey: string;
      templateId: string;
      version: string;
      docxHash: string;
    },
  ): Promise<void> {
    await this.client.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: { id: resumeId },
        UpdateExpression:
          'SET docxKey = :docxKey, docxTemplate = :templateId, docxVersion = :version, docxHash = :hash, docxStatus = :status, docxGeneratedAt = :now, updatedAt = :now',
        ExpressionAttributeValues: {
          ':docxKey': payload.docxKey,
          ':templateId': payload.templateId,
          ':version': payload.version,
          ':hash': payload.docxHash,
          ':status': 'ready',
          ':now': Date.now(),
        },
      }),
    );
  }

  async markPdfGenerationFailed(resumeId: string): Promise<void> {
    try {
      await this.client.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { id: resumeId },
          UpdateExpression: 'SET pdfStatus = :status, updatedAt = :now',
          ExpressionAttributeValues: {
            ':status': 'failed',
            ':now': Date.now(),
          },
        }),
      );
    } catch (error) {
      this.logger.error(
        `Failed to mark PDF generation failed for resumeId=${resumeId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  async markDocxGenerationFailed(resumeId: string): Promise<void> {
    try {
      await this.client.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { id: resumeId },
          UpdateExpression: 'SET docxStatus = :status, updatedAt = :now',
          ExpressionAttributeValues: {
            ':status': 'failed',
            ':now': Date.now(),
          },
        }),
      );
    } catch (error) {
      this.logger.error(
        `Failed to mark DOCX generation failed for resumeId=${resumeId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}

