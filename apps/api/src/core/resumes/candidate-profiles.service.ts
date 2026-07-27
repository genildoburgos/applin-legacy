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
  UpdateCommand,
  DeleteCommand,
} from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import type { AttributionSnapshot, AttributionTouch } from '../../common/shared/attribution';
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
  firstTouch?: AttributionTouch;
  lastTouch?: AttributionTouch;
  landingPage?: string;
  referrer?: string;
  attribution?: AttributionSnapshot;
  createdAt: number;
  updatedAt: number;
  whatsappFollowUp?: boolean;
}

@Injectable()
export class CandidateProfilesService {
  private readonly tableName =
    process.env.TABLE_CANDIDATE_PROFILES ?? 'applin-candidate-profiles';
  private readonly logger = new Logger(CandidateProfilesService.name);

  private cachedStats: {
    geoDistribution: Record<string, number>;
    registrationsOverTime: Array<{ date: string; count: number }>;
    totalCandidates: number;
  } | null = null;
  private lastStatsFetch = 0;
  private activeStatsPromise: Promise<{
    geoDistribution: Record<string, number>;
    registrationsOverTime: Array<{ date: string; count: number }>;
    totalCandidates: number;
  }> | null = null;
  private static readonly STATS_CACHE_TTL = 30_000; // 30 seconds

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
  ) {}

  async deleteCandidate(id: string): Promise<void> {
    await this.dynamoClient.send(
      new DeleteCommand({
        TableName: this.tableName,
        Key: { id },
      }),
    );
  }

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
      firstTouch:
        dto.firstTouch !== undefined
          ? (dto.firstTouch as AttributionTouch)
          : existing?.firstTouch,
      lastTouch:
        dto.lastTouch !== undefined
          ? (dto.lastTouch as AttributionTouch)
          : existing?.lastTouch,
      landingPage:
        dto.landingPage !== undefined
          ? (dto.landingPage as string)
          : existing?.landingPage,
      referrer:
        dto.referrer !== undefined
          ? (dto.referrer as string)
          : existing?.referrer,
      attribution:
        dto.attribution !== undefined
          ? (dto.attribution as AttributionSnapshot)
          : existing?.attribution,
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

  async getCandidatesStats(): Promise<{
    geoDistribution: Record<string, number>;
    registrationsOverTime: Array<{ date: string; count: number }>;
    totalCandidates: number;
  }> {
    const now = Date.now();
    if (this.cachedStats && (now - this.lastStatsFetch < CandidateProfilesService.STATS_CACHE_TTL)) {
      return this.cachedStats;
    }

    if (this.activeStatsPromise) {
      if (this.cachedStats) {
        return this.cachedStats;
      }
      return this.activeStatsPromise;
    }

    this.activeStatsPromise = (async () => {
      try {
        // Paginated scan to handle tables larger than 1MB
        const items: CandidateProfileRecord[] = [];
        let lastKey: Record<string, any> | undefined = undefined;

        do {
          const result = await this.dynamoClient.send(
            new ScanCommand({
              TableName: this.tableName,
              ProjectionExpression: '#loc, createdAt',
              ExpressionAttributeNames: { '#loc': 'location' },
              ExclusiveStartKey: lastKey,
            }),
          );
          if (result.Items) {
            items.push(...(result.Items as CandidateProfileRecord[]));
          }
          lastKey = result.LastEvaluatedKey;
        } while (lastKey);

        const geoDistribution: Record<string, number> = {};
        const registrationsOverTimeMap: Record<string, number> = {};

        for (const item of items) {
          // 1. Geo Distribution
          const loc = item.location?.trim();
          if (loc) {
            geoDistribution[loc] = (geoDistribution[loc] || 0) + 1;
          } else {
            geoDistribution['Não informado'] = (geoDistribution['Não informado'] || 0) + 1;
          }

          // 2. Registrations Over Time (by YYYY-MM-DD)
          if (item.createdAt) {
            try {
              const dateStr = new Date(item.createdAt).toISOString().split('T')[0];
              registrationsOverTimeMap[dateStr] = (registrationsOverTimeMap[dateStr] || 0) + 1;
            } catch {
              // ignore
            }
          }
        }

        // Sort registrations by date ascending
        const registrationsOverTime = Object.entries(registrationsOverTimeMap)
          .map(([date, count]) => ({ date, count }))
          .sort((a, b) => a.date.localeCompare(b.date));

        const stats = {
          geoDistribution,
          registrationsOverTime,
          totalCandidates: items.length,
        };

        this.cachedStats = stats;
        this.lastStatsFetch = Date.now();
        return stats;
      } catch (err) {
        this.logger.error('Erro ao calcular estatísticas de candidatos:', err);
        if (this.cachedStats) {
          return this.cachedStats;
        }
        return {
          geoDistribution: {},
          registrationsOverTime: [],
          totalCandidates: 0,
        };
      } finally {
        this.activeStatsPromise = null;
      }
    })();

    if (this.cachedStats) {
      return this.cachedStats;
    }
    return this.activeStatsPromise;
  }

  async updateFollowUpStatus(
    id: string,
    whatsappFollowUp: boolean,
  ): Promise<CandidateProfileRecord> {
    const existing = await this.getById(id);
    if (!existing) {
      throw new NotFoundException('Candidate profile not found');
    }
    const now = Date.now();
    await this.dynamoClient.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: { id },
        UpdateExpression: 'SET whatsappFollowUp = :whatsappFollowUp, updatedAt = :updatedAt',
        ExpressionAttributeValues: {
          ':whatsappFollowUp': whatsappFollowUp,
          ':updatedAt': now,
        },
      }),
    );
    return {
      ...existing,
      whatsappFollowUp,
      updatedAt: now,
    };
  }
}
