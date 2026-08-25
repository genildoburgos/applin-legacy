import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DynamoDBDocumentClient, GetCommand } from '@aws-sdk/lib-dynamodb';

export interface KitCandidateContext {
  candidateData: Record<string, unknown>;
  jobDescription: string | null;
  targetLanguage: 'pt' | 'en' | 'es';
  pdfKey?: string;
  docxKey?: string;
}

/**
 * Read-only candidate boundary for kit generation.
 *
 * The public resume workflow owns creation/editing of resumes. Kits only need
 * a stable snapshot of the candidate and the generated artifact keys; keeping
 * that contract here prevents the kit engine from depending on the legacy
 * public-draft application service.
 */
@Injectable()
export class KitCandidateService {
  private readonly tableName = process.env.TABLE_RESUMES ?? 'applin-resumes';

  constructor(
    @Inject('DYNAMO_CLIENT') private readonly client: DynamoDBDocumentClient,
  ) {}

  async getContext(
    resumeId: string,
    fallbackJobDescription?: string | null,
  ): Promise<KitCandidateContext> {
    const result = await this.client.send(
      new GetCommand({ TableName: this.tableName, Key: { id: resumeId } }),
    );
    const resume = result.Item as
      | {
          data?: Record<string, unknown>;
          jobDescription?: string;
          targetLanguage?: 'pt' | 'en' | 'es';
          pdfKey?: string;
          docxKey?: string;
        }
      | undefined;

    if (!resume) {
      throw new NotFoundException(`Resume with id "${resumeId}" not found`);
    }

    return {
      candidateData: resume.data ?? {},
      jobDescription: resume.jobDescription ?? fallbackJobDescription ?? null,
      targetLanguage: resume.targetLanguage ?? 'pt',
      pdfKey: resume.pdfKey,
      docxKey: resume.docxKey,
    };
  }
}
