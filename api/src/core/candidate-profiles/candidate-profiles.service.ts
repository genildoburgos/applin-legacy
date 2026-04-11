import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { normalizeAtsResumeData } from '../../infrastructure/ai/resume-data-normalize';
import { UpsertCandidateProfileDto } from './dto/upsert-candidate-profile.dto';
import { CandidateProfileEntity } from './entities/candidate-profile.entity';

@Injectable()
export class CandidateProfilesService {
  private readonly tableName =
    process.env.TABLE_CANDIDATE_PROFILES ?? 'applin-candidate-profiles';

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
  ) {}

  async getByUserId(userId: string): Promise<CandidateProfileEntity | null> {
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

    return result.Items[0] as CandidateProfileEntity;
  }

  async getById(id: string): Promise<CandidateProfileEntity | null> {
    const result = await this.dynamoClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { id },
      }),
    );

    return (result.Item as CandidateProfileEntity | undefined) ?? null;
  }

  async upsertByUserId(
    userId: string,
    dto: UpsertCandidateProfileDto,
  ): Promise<CandidateProfileEntity> {
    const existing = await this.getByUserId(userId);
    const now = Date.now();

    const item: CandidateProfileEntity = {
      id: existing?.id ?? uuidv4(),
      userId,
      name: dto.name !== undefined ? dto.name : existing?.name,
      email: dto.email !== undefined ? dto.email : existing?.email,
      phoneE164:
        dto.phoneE164 !== undefined ? dto.phoneE164 : existing?.phoneE164,
      location: dto.location !== undefined ? dto.location : existing?.location,
      originalPdfKey: existing?.originalPdfKey,
      originalPdfUrl: existing?.originalPdfUrl,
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

  async attachOriginalFile(
    userId: string,
    fileKey: string,
  ): Promise<CandidateProfileEntity> {
    const existing = await this.getByUserId(userId);
    const now = Date.now();

    const item: CandidateProfileEntity = {
      id: existing?.id ?? uuidv4(),
      userId,
      name: existing?.name,
      email: existing?.email,
      phoneE164: existing?.phoneE164,
      location: existing?.location,
      originalPdfKey: fileKey,
      originalPdfUrl: existing?.originalPdfUrl,
      masterData: existing?.masterData,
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
  ): Promise<CandidateProfileEntity> {
    const existing = await this.getByUserId(userId);
    if (!existing) {
      throw new NotFoundException('Candidate profile not found');
    }
    const now = Date.now();
    const item: CandidateProfileEntity = {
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
}
