import { Inject, Injectable } from '@nestjs/common';
import { ListTablesCommand } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { HealthResponseDto } from './dto/health-response.dto';
import { AiGatewayService, type AiAccessDiagnosticsReport } from '../../infrastructure/ai/ai-gateway.service';
import { AiHealthResponseDto } from './dto/ai-health-response.dto';

@Injectable()
export class HealthService {
  private readonly cacheTtlMs = 15000;
  private cachedHealth: HealthResponseDto | null = null;
  private cachedAt = 0;
  private inFlightCheck: Promise<HealthResponseDto> | null = null;
  private readonly aiCacheTtlMs = 30_000;
  private readonly cachedAiHealth = new Map<'extract' | 'optimize' | 'analysis', AiHealthResponseDto>();
  private readonly cachedAiAt = new Map<'extract' | 'optimize' | 'analysis', number>();
  private readonly inFlightAiCheck = new Map<'extract' | 'optimize' | 'analysis', Promise<AiHealthResponseDto>>();

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
    private readonly aiGateway: AiGatewayService,
  ) {}

  async getHealth(): Promise<HealthResponseDto> {
    const now = Date.now();
    if (this.cachedHealth && now - this.cachedAt < this.cacheTtlMs) {
      return {
        ...this.cachedHealth,
        cached: true,
      };
    }

    if (this.inFlightCheck) {
      const result = await this.inFlightCheck;
      return {
        ...result,
        cached: true,
      };
    }

    this.inFlightCheck = this.checkDependencies();
    try {
      const fresh = await this.inFlightCheck;
      this.cachedHealth = fresh;
      this.cachedAt = Date.now();
      return fresh;
    } finally {
      this.inFlightCheck = null;
    }
  }

  async getAiHealth(operation: 'extract' | 'optimize' | 'analysis' = 'optimize'): Promise<AiHealthResponseDto> {
    const now = Date.now();
    const cached = this.cachedAiHealth.get(operation);
    const cachedAt = this.cachedAiAt.get(operation) ?? 0;
    if (cached && now - cachedAt < this.aiCacheTtlMs) {
      return {
        ...cached,
        cached: true,
      };
    }

    const inFlight = this.inFlightAiCheck.get(operation);
    if (inFlight) {
      const result = await inFlight;
      return {
        ...result,
        cached: true,
      };
    }

    const checkPromise = this.checkAiDependencies(operation);
    this.inFlightAiCheck.set(operation, checkPromise);
    try {
      const fresh = await checkPromise;
      this.cachedAiHealth.set(operation, fresh);
      this.cachedAiAt.set(operation, Date.now());
      return fresh;
    } finally {
      this.inFlightAiCheck.delete(operation);
    }
  }

  private async checkDependencies(): Promise<HealthResponseDto> {
    const startedAt = Date.now();
    let dynamodbStatus: 'up' | 'down' = 'up';
    let latencyMs: number | null = null;

    try {
      await this.dynamoClient.send(new ListTablesCommand({ Limit: 1 }));
      latencyMs = Date.now() - startedAt;
    } catch {
      dynamodbStatus = 'down';
    }

    return {
      status: dynamodbStatus === 'up' ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version ?? 'unknown',
      dynamodb: {
        status: dynamodbStatus,
        latencyMs,
      },
      cached: false,
    };
  }

  private async checkAiDependencies(
    operation: 'extract' | 'optimize' | 'analysis',
  ): Promise<AiHealthResponseDto> {
    const diagnostics: AiAccessDiagnosticsReport =
      await this.aiGateway.runAccessDiagnostics(operation);

    return {
      ...diagnostics,
      cached: false,
    };
  }
}
