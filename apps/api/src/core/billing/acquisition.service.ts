import { Inject, Injectable } from '@nestjs/common';
import {
  DynamoDBDocumentClient,
  ScanCommand,
} from '@aws-sdk/lib-dynamodb';
import {
  classifyAttributionSource,
  hasIdentifiedAttribution,
} from '../../common/shared/attribution-classification';
import type { AttributionSnapshot, AttributionTouch } from '../../common/shared/attribution';
import type { ResumeEntity } from '../resumes/entities/resume.entity';
import type { TransactionRecord } from './billing.service';

type AcquisitionResumeRecord = Pick<
  ResumeEntity,
  'id' | 'candidateId' | 'createdAt' | 'firstTouch' | 'lastTouch' | 'landingPage' | 'referrer' | 'attribution'
>;

type AcquisitionTransactionRecord = Pick<
  TransactionRecord,
  | 'paymentId'
  | 'packageTitle'
  | 'userId'
  | 'resumeId'
  | 'status'
  | 'amount'
  | 'utmSource'
  | 'utmMedium'
  | 'utmCampaign'
  | 'utmContent'
  | 'firstTouch'
  | 'lastTouch'
  | 'landingPage'
  | 'referrer'
  | 'attribution'
  | 'createdAt'
  | 'mpPaymentId'
>;

export interface AcquisitionSourceRow {
  source: string;
  generations: number;
  checkouts: number;
  sales: number;
  revenue: number;
  conversionRate: number;
}

export interface AcquisitionCampaignRow {
  source: string;
  campaign: string;
  content: string;
  generations: number;
  sales: number;
}

export interface AcquisitionSummary {
  totalGenerations: number;
  identifiedGenerations: number;
  unattributedGenerations: number;
  checkouts: number;
  approvedSales: number;
  revenue: number;
  generationToSaleConversion: number;
}

export interface AcquisitionResponse {
  days: 7 | 15 | 30;
  periodStart: number;
  periodEnd: number;
  summary: AcquisitionSummary;
  bySource: AcquisitionSourceRow[];
  byCampaign: AcquisitionCampaignRow[];
}

@Injectable()
export class AcquisitionService {
  private readonly resumesTable = process.env.TABLE_RESUMES ?? 'applin-resumes';
  private readonly transactionsTable = process.env.TABLE_TRANSACTIONS ?? 'Transactions';

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
  ) {}

  async getAcquisition(daysInput?: number): Promise<AcquisitionResponse> {
    const days = this.normalizeDays(daysInput);
    const periodEnd = Date.now();
    const periodStart = periodEnd - days * 86_400_000;
    const [resumes, transactions] = await Promise.all([
      this.scanResumes(periodStart),
      this.scanTransactions(periodStart),
    ]);

    const resumesById = new Map<string, AcquisitionResumeRecord>();
    for (const resume of resumes) {
      if (!resumesById.has(resume.id)) {
        resumesById.set(resume.id, resume);
      }
    }

    const sourceRows = new Map<string, AcquisitionSourceRow>();
    const campaignRows = new Map<string, AcquisitionCampaignRow>();

    for (const resume of resumesById.values()) {
      const source = classifyAttributionSource(resume);
      this.ensureSource(sourceRows, source).generations += 1;
      const campaignKey = this.getCampaignKey(resume);
      const campaign = this.ensureCampaign(campaignRows, campaignKey);
      campaign.generations += 1;
    }

    const countedCheckoutPaymentIds = new Set<string>();
    const countedSalePaymentIds = new Set<string>();
    for (const tx of transactions) {
      if (!tx.paymentId || this.isAdminCoupon(tx)) continue;
      const relatedResume = tx.resumeId ? resumesById.get(tx.resumeId) : undefined;
      const source = classifyAttributionSource({
        ...relatedResume,
        ...tx,
        firstTouch: tx.firstTouch ?? relatedResume?.firstTouch,
        lastTouch: tx.lastTouch ?? relatedResume?.lastTouch,
        referrer: tx.referrer ?? relatedResume?.referrer,
      });
      const sourceRow = this.ensureSource(sourceRows, source);

      if (!countedCheckoutPaymentIds.has(tx.paymentId)) {
        sourceRow.checkouts += 1;
        countedCheckoutPaymentIds.add(tx.paymentId);
      }

      if (tx.status === 'APPROVED_CREDITED' && !countedSalePaymentIds.has(tx.paymentId)) {
        sourceRow.sales += 1;
        sourceRow.revenue += typeof tx.amount === 'number' ? tx.amount : 0;
        countedSalePaymentIds.add(tx.paymentId);

        const campaignKey = this.getCampaignKey(tx, relatedResume);
        const campaign = this.ensureCampaign(campaignRows, campaignKey);
        campaign.sales += 1;
      }
    }

    const totalGenerations = resumesById.size;
    const identifiedGenerations = Array.from(resumesById.values()).filter((resume) =>
      hasIdentifiedAttribution(resume),
    ).length;
    const approvedSales = countedSalePaymentIds.size;
    const revenue = Array.from(sourceRows.values()).reduce((acc, row) => acc + row.revenue, 0);

    const bySource = Array.from(sourceRows.values())
      .map((row) => ({
        ...row,
        conversionRate: row.generations > 0 ? row.sales / row.generations : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue || b.generations - a.generations);

    const byCampaign = Array.from(campaignRows.values())
      .sort((a, b) => b.sales - a.sales || b.generations - a.generations);

    return {
      days,
      periodStart,
      periodEnd,
      summary: {
        totalGenerations,
        identifiedGenerations,
        unattributedGenerations: Math.max(0, totalGenerations - identifiedGenerations),
        checkouts: countedCheckoutPaymentIds.size,
        approvedSales,
        revenue,
        generationToSaleConversion: totalGenerations > 0 ? approvedSales / totalGenerations : 0,
      },
      bySource,
      byCampaign,
    };
  }

  private normalizeDays(daysInput?: number): 7 | 15 | 30 {
    return daysInput === 7 || daysInput === 15 || daysInput === 30 ? daysInput : 30;
  }

  private async scanResumes(periodStart: number): Promise<AcquisitionResumeRecord[]> {
    const items: AcquisitionResumeRecord[] = [];
    let lastKey: Record<string, unknown> | undefined;

    do {
      const result = await this.dynamoClient.send(
        new ScanCommand({
          TableName: this.resumesTable,
          FilterExpression: 'createdAt >= :periodStart',
          ExpressionAttributeValues: { ':periodStart': periodStart },
          ExclusiveStartKey: lastKey,
        }),
      );
      items.push(...((result.Items ?? []) as AcquisitionResumeRecord[]));
      lastKey = result.LastEvaluatedKey as Record<string, unknown> | undefined;
    } while (lastKey);

    return items;
  }

  private async scanTransactions(periodStart: number): Promise<AcquisitionTransactionRecord[]> {
    const items: AcquisitionTransactionRecord[] = [];
    let lastKey: Record<string, unknown> | undefined;

    do {
      const result = await this.dynamoClient.send(
        new ScanCommand({
          TableName: this.transactionsTable,
          FilterExpression: 'createdAt >= :periodStart',
          ExpressionAttributeValues: { ':periodStart': periodStart },
          ExclusiveStartKey: lastKey,
        }),
      );
      items.push(...((result.Items ?? []) as AcquisitionTransactionRecord[]));
      lastKey = result.LastEvaluatedKey as Record<string, unknown> | undefined;
    } while (lastKey);

    return items;
  }

  private ensureSource(rows: Map<string, AcquisitionSourceRow>, source: string): AcquisitionSourceRow {
    const existing = rows.get(source);
    if (existing) return existing;
    const row: AcquisitionSourceRow = {
      source,
      generations: 0,
      checkouts: 0,
      sales: 0,
      revenue: 0,
      conversionRate: 0,
    };
    rows.set(source, row);
    return row;
  }

  private ensureCampaign(
    rows: Map<string, AcquisitionCampaignRow>,
    key: AcquisitionCampaignRow,
  ): AcquisitionCampaignRow {
    const id = `${key.source}\u0000${key.campaign}\u0000${key.content}`;
    const existing = rows.get(id);
    if (existing) return existing;
    const row: AcquisitionCampaignRow = {
      ...key,
      generations: 0,
      sales: 0,
    };
    rows.set(id, row);
    return row;
  }

  private getCampaignKey(
    record: {
      utmSource?: string | null;
      utmCampaign?: string | null;
      utmContent?: string | null;
      firstTouch?: AttributionTouch | null;
      lastTouch?: AttributionTouch | null;
      attribution?: AttributionSnapshot | null;
    },
    fallback?: AcquisitionResumeRecord,
  ): AcquisitionCampaignRow {
    const lastTouch = record.lastTouch ?? record.attribution?.lastTouch ?? fallback?.lastTouch;
    const firstTouch = record.firstTouch ?? record.attribution?.firstTouch ?? fallback?.firstTouch;
    return {
      source: record.utmSource ?? lastTouch?.utm_source ?? firstTouch?.utm_source ?? 'Desconhecido / não capturado',
      campaign: record.utmCampaign ?? lastTouch?.utm_campaign ?? firstTouch?.utm_campaign ?? 'Sem campanha',
      content: record.utmContent ?? lastTouch?.utm_content ?? firstTouch?.utm_content ?? 'Sem conteúdo',
      generations: 0,
      sales: 0,
    };
  }

  private isAdminCoupon(tx: AcquisitionTransactionRecord): boolean {
    return (
      tx.packageTitle === 'Micro SaaS Resume (Cupom Admin)' ||
      Boolean(tx.mpPaymentId?.startsWith('coupon_'))
    );
  }
}
