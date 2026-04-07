import { Inject, Injectable, NotFoundException, forwardRef } from '@nestjs/common';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { CreateWorkflowExecutionDto } from './dto/create-workflow-execution.dto';
import { WorkflowCallbackDto } from './dto/workflow-callback.dto';
import {
  WorkflowExecutionEntity,
  WorkflowExecutionStatus,
} from './entities/workflow-execution.entity';
import { ResumesService } from '../resumes/resumes.service';

@Injectable()
export class WorkflowExecutionsService {
  private readonly tableName =
    process.env.TABLE_WORKFLOW_EXECUTIONS ?? 'applin-workflow-executions';
  private readonly ttlDays = Number(process.env.WORKFLOW_EXECUTION_TTL_DAYS ?? 180);

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
    @Inject(forwardRef(() => ResumesService))
    private readonly resumesService: ResumesService,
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
    const normalized = this.normalizeCallback(dto);
    const existing = await this.findByN8nExecutionId(normalized.n8nExecutionId);
    const now = Date.now();

    if (existing && !this.canTransition(existing.status, normalized.status)) {
      return existing;
    }

    const item: WorkflowExecutionEntity = {
      id: existing?.id ?? uuidv4(),
      workflowId: normalized.workflowId,
      candidateId: normalized.candidateId,
      n8nExecutionId: normalized.n8nExecutionId,
      status: normalized.status,
      errorMessage: normalized.errorMessage ?? existing?.errorMessage,
      startedAt: existing?.startedAt ?? now,
      finishedAt:
        normalized.status === 'finished' || normalized.status === 'error'
          ? existing?.finishedAt ?? now
          : existing?.finishedAt,
      result: normalized.result ?? existing?.result,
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

    if (normalized.status === 'finished' && normalized.pdfUrl) {
      const pdfKey = this.extractS3Key(normalized.pdfUrl);
      if (pdfKey) {
        if (normalized.resumeId) {
          await this.resumesService.attachGeneratedPdf(
            normalized.resumeId,
            pdfKey,
            normalized.pdfUrl,
          );
        } else {
          await this.resumesService.attachGeneratedPdfByCandidateId(
            normalized.candidateId,
            pdfKey,
            normalized.pdfUrl,
          );
        }
      }
    }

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

  private normalizeCallback(dto: WorkflowCallbackDto): {
    workflowId: string;
    candidateId: string;
    n8nExecutionId: string;
    status: WorkflowExecutionStatus;
    errorMessage?: string;
    result?: Record<string, unknown>;
    pdfUrl?: string;
    resumeId?: string;
  } {
    const workflowId = dto.workflowId ?? dto.workflow_id ?? 'unknown-workflow';
    const candidateId = dto.candidateId ?? dto.candidate_id;
    const n8nExecutionId = dto.n8nExecutionId ?? dto.n8n_execution_id;

    if (!candidateId || !n8nExecutionId) {
      throw new NotFoundException(
        'candidateId and n8nExecutionId are required in callback payload',
      );
    }

    return {
      workflowId,
      candidateId,
      n8nExecutionId,
      status: dto.status,
      errorMessage: dto.errorMessage,
      result: dto.result,
      pdfUrl: dto.pdfUrl ?? dto.pdf_url,
      resumeId: dto.resumeId ?? dto.resume_id,
    };
  }

  private canTransition(
    current: WorkflowExecutionStatus,
    next: WorkflowExecutionStatus,
  ): boolean {
    const order: Record<WorkflowExecutionStatus, number> = {
      started: 0,
      processing: 1,
      finished: 2,
      error: 2,
    };

    if (current === next) {
      return false;
    }

    return order[next] >= order[current];
  }

  private extractS3Key(url: string): string | null {
    try {
      const parsed = new URL(url);
      return parsed.pathname.startsWith('/')
        ? parsed.pathname.slice(1)
        : parsed.pathname;
    } catch {
      return null;
    }
  }
}
