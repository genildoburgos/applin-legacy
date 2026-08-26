import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { DynamoDBDocumentClient, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { KitRepository } from './kit.repository';
import { DeliveryFailureRepository } from './dlq.repository';
import { KitEngineService } from './kit-engine.service';
import { MailService } from '../../infrastructure/mail/mail.service';
import { S3Service } from '../../infrastructure/aws/s3/s3.service';
import { getDeliveryDocumentsForPlan } from './catalog/delivery.catalog';
import type { PlanId } from './catalog/plan.catalog';
import type { KitRecord } from './interfaces/kit.interfaces';
import { MonitoringService } from '../monitoring/monitoring.service';
import { KitCandidateService } from './kit-candidate.service';

export interface KitDeliveryOrder { orderId: string; userId: string; email: string; resumeId: string; planId: PlanId; targetLanguage?: 'pt' | 'en' | 'es'; jobDescription?: string; }

@Injectable()
export class DeliveryService {
  private readonly logger = new Logger(DeliveryService.name);
  private readonly transactionsTable = process.env.TABLE_TRANSACTIONS ?? 'Transactions';

  constructor(
    @Inject('DYNAMO_CLIENT') private readonly client: DynamoDBDocumentClient,
    private readonly kits: KitRepository,
    private readonly failures: DeliveryFailureRepository,
    private readonly engine: KitEngineService,
    private readonly mail: MailService,
    private readonly s3: S3Service,
    private readonly candidateService: KitCandidateService,
    @Optional() private readonly monitoring?: MonitoringService,
  ) {}

  async dispatchKitDelivery(order: KitDeliveryOrder): Promise<KitRecord> {
    const existing = await this.kits.findByOrderId(order.orderId);
    if (existing) {
      if (existing.status === 'COMPLETED') await this.sendDeliveryEmail(order, existing);
      return existing;
    }
    const kit = await this.kits.createKit({ resumeId: order.resumeId, userId: order.userId, planId: order.planId, orderId: order.orderId, targetLanguage: order.targetLanguage, jobDescription: order.jobDescription });
    this.logger.log(JSON.stringify({ event: 'KIT_DELIVERY_DISPATCHED', kitId: kit.kitId, orderId: order.orderId, userId: order.userId }));
    await this.updateTransaction(order.orderId, 'PROCESSING', kit.kitId);
    await this.processKitDelivery(order, kit);
    return this.kits.requireKit(kit.kitId);
  }

  async enqueueKitDelivery(order: KitDeliveryOrder): Promise<KitRecord> {
    const existing = await this.kits.findByOrderId(order.orderId);
    if (existing) return existing;
    const kit = await this.kits.createKit({ resumeId: order.resumeId, userId: order.userId, planId: order.planId, orderId: order.orderId, targetLanguage: order.targetLanguage, jobDescription: order.jobDescription });
    this.logger.log(JSON.stringify({ event: 'KIT_DELIVERY_ENQUEUED', kitId: kit.kitId, orderId: order.orderId }));
    await this.updateTransaction(order.orderId, 'PROCESSING', kit.kitId);
    setImmediate(() => this.processKitDelivery(order, kit).catch((error: unknown) => {
      this.logger.error(JSON.stringify({ event: 'KIT_DELIVERY_ASYNC_FAILED', kitId: kit.kitId, error: error instanceof Error ? error.message : String(error) }));
      void this.updateTransaction(order.orderId, 'DELIVERY_FAILED', kit.kitId);
    }));
    return kit;
  }

  private async processKitDelivery(order: KitDeliveryOrder, kit: KitRecord): Promise<void> {
    await this.engine.generateKit(kit.kitId);
    const completed = await this.kits.requireKit(kit.kitId);

    if (completed.status === 'COMPLETED') {
      try {
        await this.sendDeliveryEmail(order, completed);
      } catch (error: unknown) {
        await this.updateTransaction(order.orderId, 'CREDIT_FAILED', kit.kitId);
        this.logger.error(JSON.stringify({ event: 'KIT_DELIVERY_EMAIL_FAILED', kitId: kit.kitId, orderId: order.orderId, error: error instanceof Error ? error.message : String(error) }));
        throw error;
      }
      await this.updateTransaction(order.orderId, 'APPROVED_CREDITED', kit.kitId);
      this.monitoring?.trackKitDeliveryCompleted(kit.kitId, order.userId);
    } else if (completed.status === 'FAILED') {
      const failedMaterials = Object.entries(completed.materials).filter(([, value]) => value.status === 'FAILED').map(([key]) => key as never);
      await this.failures.createFailure({ kitId: kit.kitId, orderId: order.orderId, userId: order.userId, planId: order.planId, failedMaterials, error: 'Kit generation failed' });
      this.monitoring?.trackKitDeliveryFailed(kit.kitId, order.orderId, 0, 'Kit generation failed');
      await this.updateTransaction(order.orderId, 'DELIVERY_FAILED', kit.kitId);
    }
  }

  async resendDelivery(order: KitDeliveryOrder, kit: KitRecord): Promise<void> {
    if (kit.status === 'COMPLETED') await this.sendDeliveryEmail(order, kit);
  }

  async getKitProgress(kitId: string): Promise<KitRecord> {
    return this.kits.requireKit(kitId);
  }

  private async sendDeliveryEmail(order: KitDeliveryOrder, kit: KitRecord): Promise<void> {
    const deliverables = getDeliveryDocumentsForPlan(order.planId).map((document) => {
      if (document.source.kind === 'MATERIAL') {
        const material = kit.materials[document.source.materialType];
        if (!material || material.status !== 'COMPLETED' || !material.s3Key) {
          throw new Error(`Material ${document.source.materialType} is missing from completed kit ${kit.kitId}`);
        }
        if (material.contentType !== document.contentType) {
          throw new Error(`Material ${document.source.materialType} has an unexpected content type in completed kit ${kit.kitId}`);
        }
        return { label: document.label, key: material.s3Key, contentType: document.contentType, filename: document.filename };
      }

      const artifact = kit.artifacts?.[document.id];
      if (!artifact || !artifact.s3Key || artifact.contentType !== document.contentType) {
        throw new Error(`Document ${document.id} is missing from completed kit ${kit.kitId}`);
      }
      return { label: document.label, key: artifact.s3Key, contentType: document.contentType, filename: document.filename };
    });
    const attachments = await Promise.all(deliverables.map(async ({ label, key, contentType, filename }) => {
      const content = await this.s3.getObjectBuffer(key);
      return {
        filename,
        contentType,
        content, label, sizeBytes: content.byteLength,
      };
    }));
    const totalBytes = attachments.reduce((total, item) => total + item.content.byteLength, 0);
    const maxBytes = Number(process.env.KIT_EMAIL_ATTACHMENTS_MAX_BYTES ?? 7 * 1024 * 1024);
    if (totalBytes > maxBytes) throw new Error(`Kit attachments exceed configured email budget (${maxBytes} bytes)`);
    const personalization = await this.getDeliveryPersonalization(order);
    await this.mail.sendKitDeliveryEmail({
      to: order.email,
      attachments,
      candidateName: personalization.candidateName,
      targetRole: personalization.targetRole,
      supportWhatsAppUrl: process.env.SUPPORT_WHATSAPP_URL,
      idempotencyKey: `kit-delivery:${order.orderId}`,
    });
  }

  private async getDeliveryPersonalization(order: KitDeliveryOrder): Promise<{ candidateName?: string; targetRole?: string }> {
    try {
      const context = await this.candidateService.getContext(order.resumeId, order.jobDescription);
      const name = this.readString(context.candidateData, 'name');
      const rawRole = this.readString(context.candidateData, 'title') || this.readString(context.candidateData, 'role');
      const targetRole = rawRole && rawRole.trim().toLowerCase() !== name.trim().toLowerCase() ? rawRole : undefined;
      return { candidateName: name || undefined, targetRole };
    } catch (error: unknown) {
      this.logger.warn(JSON.stringify({
        event: 'KIT_DELIVERY_PERSONALIZATION_UNAVAILABLE',
        resumeId: order.resumeId,
        error: error instanceof Error ? error.message : String(error),
      }));
      return {};
    }
  }

  private readString(value: Record<string, unknown>, key: string): string {
    return typeof value[key] === 'string' ? value[key] as string : '';
  }

  private async updateTransaction(orderId: string, status: string, kitId: string): Promise<void> {
    await this.client.send(new UpdateCommand({
      TableName: this.transactionsTable, Key: { paymentId: orderId },
      UpdateExpression: 'SET #status = :status, kitId = :kitId, updatedAt = :updatedAt',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: { ':status': status, ':kitId': kitId, ':updatedAt': Date.now() },
    }));
  }
}
