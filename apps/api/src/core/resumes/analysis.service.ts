import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  DynamoDBDocumentClient,
  PutCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';
import { ResumeAnalysisEntity } from './entities/resume-analysis.entity';

@Injectable()
export class AnalysisService {
  private readonly tableName =
    process.env.TABLE_RESUME_ANALYSES ?? 'applin-resume-analyses';
  private readonly logger = new Logger(AnalysisService.name);

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
  ) {}

  async create(entity: ResumeAnalysisEntity): Promise<ResumeAnalysisEntity> {
    await this.dynamoClient.send(
      new PutCommand({ TableName: this.tableName, Item: entity }),
    );
    return entity;
  }

  async getByResumeId(resumeId: string): Promise<ResumeAnalysisEntity | null> {
    const result = await this.dynamoClient.send(
      new QueryCommand({
        TableName: this.tableName,
        IndexName: 'ResumeIndex',
        KeyConditionExpression: 'resumeId = :resumeId',
        ExpressionAttributeValues: { ':resumeId': resumeId },
        Limit: 1,
      }),
    );

    if (!result.Items || result.Items.length === 0) {
      return null;
    }

    return result.Items[0] as ResumeAnalysisEntity;
  }

  async existsForResume(resumeId: string): Promise<boolean> {
    const result = await this.dynamoClient.send(
      new QueryCommand({
        TableName: this.tableName,
        IndexName: 'ResumeIndex',
        KeyConditionExpression: 'resumeId = :resumeId',
        ExpressionAttributeValues: { ':resumeId': resumeId },
        Limit: 1,
        ProjectionExpression: 'id',
      }),
    );

    return (result.Items?.length ?? 0) > 0;
  }
}
