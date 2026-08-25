import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  DynamoDBDocumentClient,
  PutCommand,
} from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { ExtractionAgentService } from '../../infrastructure/ai/extraction-agent/extraction-agent.service';
import { ResumeParserService } from '../../infrastructure/renderer/services/resume-parser.service';
import {
  finalizeResumeDataForPersistence,
  normalizeAtsResumeData,
} from '../../common/shared/resume-data-normalize';

export type KitCandidatePlan = 'FREE' | 'PREMIUM';

export interface CreateKitCandidateInput {
  candidateId: string;
  rawText?: string;
  fileBuffer?: Buffer;
  mimeType?: string;
  jobDescription?: string;
  targetLanguage: 'pt' | 'en' | 'es';
  plan?: KitCandidatePlan;
}

export interface KitCandidatePipelineResult {
  resumeId: string;
  candidateId: string;
  data: Record<string, unknown>;
  jobDescription?: string;
  targetLanguage: 'pt' | 'en' | 'es';
  warnings: string[];
  extractionModel: string;
}

/**
 * Application pipeline for creating the canonical candidate snapshot used by
 * a kit. Public draft/session concerns deliberately do not enter this flow.
 */
@Injectable()
export class KitCandidatePipelineService {
  private readonly tableName = process.env.TABLE_RESUMES ?? 'applin-resumes';

  constructor(
    @Inject('DYNAMO_CLIENT') private readonly client: DynamoDBDocumentClient,
    private readonly parser: ResumeParserService,
    private readonly extractor: ExtractionAgentService,
  ) {}

  async create(
    input: CreateKitCandidateInput,
  ): Promise<KitCandidatePipelineResult> {
    if (!input.candidateId?.trim()) {
      throw new BadRequestException('candidateId is required');
    }
    if (!input.rawText && !input.fileBuffer) {
      throw new BadRequestException('rawText or fileBuffer is required');
    }
    if (input.fileBuffer && !input.mimeType) {
      throw new BadRequestException('mimeType is required with fileBuffer');
    }

    const documentText = input.fileBuffer
      ? await this.parser.parseFromBuffer(input.fileBuffer, input.mimeType!)
      : this.parser.parseFromText(input.rawText!);
    const extracted = await this.extractor.extractFromDocumentText({
      candidateId: input.candidateId,
      sourcePdfKey: '',
      documentText,
      languageHint: input.targetLanguage,
    });
    const data = finalizeResumeDataForPersistence(
      normalizeAtsResumeData(extracted.resumeData as unknown as Record<string, unknown>, {
        preferredLang: input.targetLanguage,
      }),
      input.targetLanguage,
    );
    const now = Date.now();
    const resumeId = uuidv4();

    await this.client.send(
      new PutCommand({
        TableName: this.tableName,
        Item: {
          id: resumeId,
          candidateId: input.candidateId,
          plan: input.plan ?? 'PREMIUM',
          data,
          jobDescription: input.jobDescription,
          targetLanguage: input.targetLanguage,
          contentVersion: 1,
          pdfStatus: 'not_generated',
          docxStatus: 'not_generated',
          createdAt: now,
          updatedAt: now,
        },
        ConditionExpression: 'attribute_not_exists(id)',
      }),
    );

    return {
      resumeId,
      candidateId: input.candidateId,
      data,
      jobDescription: input.jobDescription,
      targetLanguage: input.targetLanguage,
      warnings: extracted.warnings,
      extractionModel: extracted.model,
    };
  }
}
