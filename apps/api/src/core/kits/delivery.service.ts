import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { DynamoDBDocumentClient, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { KitRepository } from './kit.repository';
import { DeliveryFailureRepository } from './dlq.repository';
import { KitEngineService } from './kit-engine.service';
import { MailService } from '../../infrastructure/mail/mail.service';
import type { PlanId } from './catalog/plan.catalog';
import type { KitRecord } from './interfaces/kit.interfaces';
import { MonitoringService } from '../monitoring/monitoring.service';

export interface KitDeliveryOrder { orderId: string; userId: string; email: string; resumeId: string; planId: PlanId; }
@Injectable()
export class DeliveryService {
  private readonly logger = new Logger(DeliveryService.name); private readonly transactionsTable = process.env.TABLE_TRANSACTIONS ?? 'Transactions';
  constructor(@Inject('DYNAMO_CLIENT') private readonly client: DynamoDBDocumentClient, private readonly kits: KitRepository, private readonly failures: DeliveryFailureRepository, private readonly engine: KitEngineService, private readonly mail: MailService, @Optional() private readonly monitoring?: MonitoringService) {}
  async dispatchKitDelivery(order: KitDeliveryOrder): Promise<KitRecord> { const kit = await this.kits.createKit({ resumeId: order.resumeId, userId: order.userId, planId: order.planId, orderId: order.orderId }); this.logger.log(JSON.stringify({ event: 'KIT_DELIVERY_DISPATCHED', kitId: kit.kitId, orderId: order.orderId, userId: order.userId })); await this.updateTransaction(order.orderId, 'PROCESSING', kit.kitId); await this.engine.generateKit(kit.kitId); const completed = await this.kits.requireKit(kit.kitId); if (completed.status === 'COMPLETED') { try { await this.sendDeliveryEmail(order, completed); } catch (error: unknown) { this.logger.error(JSON.stringify({ event: 'KIT_DELIVERY_EMAIL_FAILED', kitId: kit.kitId, orderId: order.orderId, error: error instanceof Error ? error.message : String(error) })); } await this.updateTransaction(order.orderId, 'APPROVED_CREDITED', kit.kitId); this.monitoring?.trackKitDeliveryCompleted(kit.kitId, order.userId); } else if (completed.status === 'FAILED') { const failedMaterials = Object.entries(completed.materials).filter(([, value]) => value.status === 'FAILED').map(([key]) => key as never); await this.failures.createFailure({ kitId: kit.kitId, orderId: order.orderId, userId: order.userId, planId: order.planId, failedMaterials, error: 'Kit generation failed' }); this.monitoring?.trackKitDeliveryFailed(kit.kitId, order.orderId, 0, 'Kit generation failed'); await this.updateTransaction(order.orderId, 'DELIVERY_FAILED', kit.kitId); } return completed; }
  async resendDelivery(order: KitDeliveryOrder, kit: KitRecord): Promise<void> { if (kit.status === 'COMPLETED') await this.sendDeliveryEmail(order, kit); }
  private async sendDeliveryEmail(order: KitDeliveryOrder, kit: KitRecord): Promise<void> { const api = process.env.API_URL ?? process.env.BACKEND_URL ?? 'http://localhost:3000'; const links = Object.entries(kit.materials).filter(([, material]) => material.status === 'COMPLETED').map(([materialType]) => `${api}/kits/${kit.kitId}/materials/${materialType}/download`); await this.mail.sendKitDeliveryEmail({ to: order.email, links }); }
  private async updateTransaction(orderId: string, status: string, kitId: string): Promise<void> { await this.client.send(new UpdateCommand({ TableName: this.transactionsTable, Key: { paymentId: orderId }, UpdateExpression: 'SET #status = :status, kitId = :kitId, updatedAt = :updatedAt', ExpressionAttributeNames: { '#status': 'status' }, ExpressionAttributeValues: { ':status': status, ':kitId': kitId, ':updatedAt': Date.now() } })); }
}
