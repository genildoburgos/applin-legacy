import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { DynamoDBDocumentClient, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { KitRepository } from './kit.repository';
import { KitEngineService } from './kit-engine.service';
import { DeliveryService } from './delivery.service';
import type { PlanId } from './catalog/plan.catalog';
import { ResumesService } from '../resumes/resumes.service';

interface StuckTransaction { paymentId: string; userId?: string; email?: string; resumeId?: string; planId?: PlanId; kitId?: string; publicEditToken?: string; offerId?: string; status?: string; updatedAt?: number; }

@Injectable()
export class KitRecoveryService {
  private readonly logger = new Logger(KitRecoveryService.name); private readonly table = process.env.TABLE_TRANSACTIONS ?? 'Transactions';
  constructor(@Inject('DYNAMO_CLIENT') private readonly client: DynamoDBDocumentClient, private readonly kits: KitRepository, private readonly engine: KitEngineService, private readonly delivery: DeliveryService, @Optional() private readonly resumes?: ResumesService) {}
  @Cron('*/15 * * * *')
  async recoverStuckDeliveries(): Promise<void> { const result = await this.client.send(new ScanCommand({ TableName: this.table, FilterExpression: '#status IN (:processing, :creditFailed) AND updatedAt < :cutoff', ExpressionAttributeNames: { '#status': 'status' }, ExpressionAttributeValues: { ':processing': 'PROCESSING', ':creditFailed': 'CREDIT_FAILED', ':cutoff': Date.now() - 10 * 60 * 1000 }, Limit: 5 })); const transactions = (result.Items as StuckTransaction[] | undefined) ?? []; for (const transaction of transactions) await this.recover(transaction); }
  private async recover(transaction: StuckTransaction): Promise<void> { if (!transaction.planId || !transaction.userId || !transaction.email || !transaction.resumeId) return; this.logger.log(JSON.stringify({ event: 'DELIVERY_RECOVERY_ATTEMPTED', orderId: transaction.paymentId })); const existing = transaction.kitId ? await this.kits.getKit(transaction.kitId) : null; if (!existing) { if (this.resumes && transaction.publicEditToken) await this.resumes.ensurePaidPublicDraftCompleted(transaction.resumeId, transaction.publicEditToken, transaction.paymentId, transaction.offerId === 'PDF_ONLY' || transaction.offerId === 'resume_pdf' ? 'PDF_ONLY' : 'COMPLETE'); await this.delivery.dispatchKitDelivery({ orderId: transaction.paymentId, userId: transaction.userId, email: transaction.email, resumeId: transaction.resumeId, planId: transaction.planId }); return; } if (existing.status === 'FAILED') { for (const [material, record] of Object.entries(existing.materials)) if (record.status === 'FAILED') await this.engine.retryMaterial(existing.kitId, material as never); } else if (existing.status === 'COMPLETED') await this.delivery.resendDelivery({ orderId: transaction.paymentId, userId: transaction.userId, email: transaction.email, resumeId: transaction.resumeId, planId: transaction.planId }, existing); }
}
