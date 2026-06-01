import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  ScanCommand,
} from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { normalizeAtsResumeData } from '../../common/shared/resume-data-normalize';

/**
 * Minimal candidate profiles service retained for the public micro-SaaS flow.
 * The full CandidateProfilesModule (controller, DTOs, entities, tests) has been removed.
 * This service manages anonymous candidate profiles used to associate resumes with
 * a candidateId in the public generation flow.
 */

export interface CandidateProfileRecord {
  id: string;
  userId: string;
  name?: string;
  email?: string;
  phoneE164?: string;
  location?: string;
  masterData?: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
}

@Injectable()
export class CandidateProfilesService {
  private readonly tableName =
    process.env.TABLE_CANDIDATE_PROFILES ?? 'applin-candidate-profiles';
  private readonly logger = new Logger(CandidateProfilesService.name);

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
  ) {}

  async getByUserId(userId: string): Promise<CandidateProfileRecord | null> {
    const result = await this.dynamoClient.send(
      new QueryCommand({
        TableName: this.tableName,
        IndexName: 'UserIndex',
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: { ':userId': userId },
        ScanIndexForward: false,
        Limit: 1,
      }),
    );

    if (!result.Items || result.Items.length === 0) {
      return null;
    }

    return result.Items[0] as CandidateProfileRecord;
  }

  async getById(id: string): Promise<CandidateProfileRecord | null> {
    const result = await this.dynamoClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { id },
      }),
    );

    return (result.Item as CandidateProfileRecord | undefined) ?? null;
  }

  async upsertByUserId(
    userId: string,
    dto: Record<string, unknown>,
  ): Promise<CandidateProfileRecord> {
    const existing = await this.getByUserId(userId);
    const now = Date.now();

    const item: CandidateProfileRecord = {
      id: existing?.id ?? uuidv4(),
      userId,
      name: dto.name !== undefined ? (dto.name as string) : existing?.name,
      email: dto.email !== undefined ? (dto.email as string) : existing?.email,
      phoneE164: dto.phoneE164 !== undefined ? (dto.phoneE164 as string) : existing?.phoneE164,
      location: dto.location !== undefined ? (dto.location as string) : existing?.location,
      masterData:
        dto.masterData !== undefined
          ? normalizeAtsResumeData(dto.masterData as Record<string, unknown>)
          : existing?.masterData,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: item,
      }),
    );

    return item;
  }

  async updateMasterDataByUserId(
    userId: string,
    masterData: Record<string, unknown>,
  ): Promise<CandidateProfileRecord> {
    const existing = await this.getByUserId(userId);
    if (!existing) {
      throw new NotFoundException('Candidate profile not found');
    }
    const now = Date.now();
    const item: CandidateProfileRecord = {
      ...existing,
      masterData: normalizeAtsResumeData(masterData),
      updatedAt: now,
    };

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: item,
      }),
    );

    return item;
  }

  async listCandidatesPaginated(
    limit: number,
    cursor?: string,
  ): Promise<{ items: CandidateProfileRecord[]; lastEvaluatedKey?: Record<string, any> }> {
    let exclusiveStartKey: Record<string, any> | undefined = undefined;
    if (cursor) {
      try {
        exclusiveStartKey = JSON.parse(
          Buffer.from(cursor, 'base64').toString('utf8'),
        );
      } catch (e) {
        this.logger.warn(`Failed to parse candidates pagination cursor: ${cursor}`, e);
      }
    }

    const result = await this.dynamoClient.send(
      new ScanCommand({
        TableName: this.tableName,
        Limit: limit,
        ExclusiveStartKey: exclusiveStartKey,
      }),
    );

    return {
      items: (result.Items as CandidateProfileRecord[]) || [],
      lastEvaluatedKey: result.LastEvaluatedKey,
    };
  }
}
