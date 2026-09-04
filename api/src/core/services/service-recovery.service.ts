import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { DynamoDBDocumentClient, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { KitRepository } from './service.repository';
import { ServiceEngineService } from './service-engine.service';
import { DeliveryService } from './delivery.service';
import type { PlanId } from './catalog/plan.catalog';
import { KitPreparationService } from './service-preparation.service';
import { KitStateMachineService } from './service-state-machine.service';
import { RedisLockService } from '../../infrastructure/redis/redis-lock.service';

interface StuckTransaction { paymentId: string; userId?: string; email?: string; resumeId?: string; serviceId?: PlanId; planId?: PlanId; kitId?: string; offerId?: string; status?: string; updatedAt?: number; }

@Injectable()
export class KitRecoveryService {
  private readonly logger = new Logger(KitRecoveryService.name); private readonly table = process.env.TABLE_TRANSACTIONS ?? 'Transactions';
  constructor(@Inject('DYNAMO_CLIENT') private readonly client: DynamoDBDocumentClient, private readonly kits: KitRepository, private readonly engine: ServiceEngineService, private readonly delivery: DeliveryService, private readonly stateMachine: KitStateMachineService, private readonly lock: RedisLockService, @Optional() private readonly preparation?: KitPreparationService) {}
  @Cron('*/15 * * * *')
  async recoverStuckDeliveries(): Promise<void> {
    await this.lock.withLock('service-recovery', 14 * 60, async () => {
      await this.recoverStuckMaterials();
      const result = await this.client.send(new ScanCommand({ TableName: this.table, FilterExpression: '#status IN (:processing, :creditFailed) AND updatedAt < :cutoff', ExpressionAttributeNames: { '#status': 'status' }, ExpressionAttributeValues: { ':processing': 'PROCESSING', ':creditFailed': 'CREDIT_FAILED', ':cutoff': Date.now() - 10 * 60 * 1000 }, Limit: 5 }));
      const transactions = (result.Items as StuckTransaction[] | undefined) ?? [];
      for (const transaction of transactions) await this.recover(transaction);
    });
  }
  private async recoverStuckMaterials(): Promise<void> { const kits = await this.kits.scanProcessingKits(Date.now() - Number(process.env.SERVICE_MATERIAL_TIMEOUT_MS ?? 15 * 60 * 1000)); for (const kit of kits) { for (const [material, record] of Object.entries(kit.materials)) { if (record.status !== 'PROCESSING') continue; await this.stateMachine.transitionMaterialStatus(kit.kitId, material as never, 'PROCESSING', 'FAILED', { error: 'Material timed out and was scheduled for recovery' }); } const refreshed = await this.kits.requireKit(kit.kitId); for (const [material, record] of Object.entries(refreshed.materials)) if (record.status === 'FAILED') await this.engine.retryMaterial(kit.kitId, material as never); } }
  private async recover(transaction: StuckTransaction): Promise<void> { const serviceId = transaction.serviceId ?? transaction.planId; if (!serviceId || !transaction.userId || !transaction.email || !transaction.resumeId) return; this.logger.log(JSON.stringify({ event: 'SERVICE_DELIVERY_RECOVERY_ATTEMPTED', serviceId, orderId: transaction.paymentId })); const existing = transaction.kitId ? await this.kits.getKit(transaction.kitId) : null; if (!existing) { await this.preparation?.ensureCandidateReady(transaction.resumeId); await this.delivery.dispatchService({ orderId: transaction.paymentId, userId: transaction.userId, email: transaction.email, resumeId: transaction.resumeId, serviceId }); return; } if (existing.status === 'FAILED') { for (const [material, record] of Object.entries(existing.materials)) if (record.status === 'FAILED') await this.engine.retryMaterial(existing.kitId, material as never); } else if (existing.status === 'COMPLETED') await this.delivery.resendDelivery({ orderId: transaction.paymentId, userId: transaction.userId, email: transaction.email, resumeId: transaction.resumeId, serviceId }, existing); }
}
