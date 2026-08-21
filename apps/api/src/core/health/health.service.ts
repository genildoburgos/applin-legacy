import { Inject, Injectable } from '@nestjs/common';
import { ListTablesCommand } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { HealthResponseDto } from './dto/health-response.dto';

@Injectable()
export class HealthService {
  private readonly cacheTtlMs = 15000;
  private cachedHealth: HealthResponseDto | null = null;
  private cachedAt = 0;
  private inFlightCheck: Promise<HealthResponseDto> | null = null;

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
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

}
