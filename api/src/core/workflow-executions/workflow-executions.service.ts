import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { CreateWorkflowExecutionDto } from './dto/create-workflow-execution.dto';
import { WorkflowCallbackDto } from './dto/workflow-callback.dto';
import { WorkflowExecutionEntity } from './entities/workflow-execution.entity';

@Injectable()
export class WorkflowExecutionsService {
  private readonly tableName =
    process.env.TABLE_WORKFLOW_EXECUTIONS ?? 'applin-workflow-executions';
  private readonly ttlDays = Number(process.env.WORKFLOW_EXECUTION_TTL_DAYS ?? 180);

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
  ) {}

  async create(
    dto: CreateWorkflowExecutionDto,
  ): Promise<WorkflowExecutionEntity> {
    const now = Date.now();
    const item: WorkflowExecutionEntity = {
      id: uuidv4(),
      candidateId: dto.candidateId,
      workflowId: dto.workflowId,
      n8nExecutionId: dto.n8nExecutionId,
      status: dto.status ?? 'started',
      startedAt: now,
      expiresAt: Math.floor((now + this.ttlDays * 24 * 60 * 60 * 1000) / 1000),
    };

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: item,
      }),
    );

    return item;
  }

  async findOne(id: string): Promise<WorkflowExecutionEntity> {
    const result = await this.dynamoClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { id },
      }),
    );

    if (!result.Item) {
      throw new NotFoundException(`Workflow execution "${id}" not found`);
    }

    return result.Item as WorkflowExecutionEntity;
  }

  async upsertFromCallback(
    dto: WorkflowCallbackDto,
  ): Promise<WorkflowExecutionEntity> {
    const existing = await this.findByN8nExecutionId(dto.n8nExecutionId);
    const now = Date.now();

    const item: WorkflowExecutionEntity = {
      id: existing?.id ?? uuidv4(),
      workflowId: dto.workflowId,
      candidateId: dto.candidateId,
      n8nExecutionId: dto.n8nExecutionId,
      status: dto.status,
      errorMessage: dto.errorMessage ?? existing?.errorMessage,
      startedAt: existing?.startedAt ?? now,
      finishedAt: dto.status === 'finished' || dto.status === 'error' ? now : undefined,
      result: dto.result ?? existing?.result,
      expiresAt:
        existing?.expiresAt ??
        Math.floor((now + this.ttlDays * 24 * 60 * 60 * 1000) / 1000),
    };

    await this.dynamoClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: item,
      }),
    );

    return item;
  }

  async findByN8nExecutionId(
    n8nExecutionId: string,
  ): Promise<WorkflowExecutionEntity | null> {
    const result = await this.dynamoClient.send(
      new QueryCommand({
        TableName: this.tableName,
        IndexName: 'N8nExecutionIndex',
        KeyConditionExpression: 'n8nExecutionId = :n8nExecutionId',
        ExpressionAttributeValues: {
          ':n8nExecutionId': n8nExecutionId,
        },
        Limit: 1,
      }),
    );

    if (!result.Items || result.Items.length === 0) {
      return null;
    }

    return result.Items[0] as WorkflowExecutionEntity;
  }

  async findByCandidateId(candidateId: string): Promise<WorkflowExecutionEntity[]> {
    const result = await this.dynamoClient.send(
      new QueryCommand({
        TableName: this.tableName,
        IndexName: 'CandidateStartedAtIndex',
        KeyConditionExpression: 'candidateId = :candidateId',
        ExpressionAttributeValues: {
          ':candidateId': candidateId,
        },
        ScanIndexForward: false,
      }),
    );

    return (result.Items ?? []) as WorkflowExecutionEntity[];
  }
}
