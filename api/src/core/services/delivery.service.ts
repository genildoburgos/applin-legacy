import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { DynamoDBDocumentClient, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { KitRepository } from './service.repository';
import { DeliveryFailureRepository } from './dlq.repository';
import { ServiceEngineService } from './service-engine.service';
import { MailService } from '../../infrastructure/mail/mail.service';
import { S3Service } from '../../infrastructure/aws/s3/s3.service';
import { getDeliveryDocumentsForPlan } from './catalog/delivery.catalog';
import type { PlanId } from './catalog/plan.catalog';
import type { KitRecord } from './interfaces/service.interfaces';
import { MonitoringService } from '../monitoring/monitoring.service';
import { KitCandidateService } from './service-candidate.service';
import { resolveServiceProductSnapshot } from '../billing/catalog/product.catalog';

export interface ServiceDeliveryOrder { orderId: string; userId: string; email: string; resumeId: string; serviceId: PlanId; targetLanguage?: 'pt' | 'en' | 'es'; jobDescription?: string; }

@Injectable()
export class DeliveryService {
  private readonly logger = new Logger(DeliveryService.name);
  private readonly transactionsTable = process.env.TABLE_TRANSACTIONS ?? 'Transactions';

  constructor(
    @Inject('DYNAMO_CLIENT') private readonly client: DynamoDBDocumentClient,
    private readonly kits: KitRepository,
    private readonly failures: DeliveryFailureRepository,
    private readonly engine: ServiceEngineService,
    private readonly mail: MailService,
    private readonly s3: S3Service,
    private readonly candidateService: KitCandidateService,
    @Optional() private readonly monitoring?: MonitoringService,
  ) {}

  async dispatchService(order: ServiceDeliveryOrder): Promise<KitRecord> {
    const existing = await this.kits.findByOrderId(order.orderId, order.serviceId);
    if (existing) {
      if (existing.status === 'COMPLETED') await this.sendDeliveryEmail(order, existing);
      return existing;
    }
    const kit = await this.kits.createKit({ resumeId: order.resumeId, userId: order.userId, serviceId: order.serviceId, orderId: order.orderId, targetLanguage: order.targetLanguage, jobDescription: order.jobDescription });
    this.logServiceEvent('SERVICE_DELIVERY_DISPATCHED', order, kit.kitId, { userId: order.userId });
    await this.updateTransaction(order.orderId, 'PROCESSING', kit.kitId, order.serviceId);
    await this.processKitDelivery(order, kit);
    return this.kits.requireKit(kit.kitId);
  }

  async enqueueService(order: ServiceDeliveryOrder): Promise<KitRecord> {
    const existing = await this.kits.findByOrderId(order.orderId, order.serviceId);
    if (existing) return existing;
    const kit = await this.kits.createKit({ resumeId: order.resumeId, userId: order.userId, serviceId: order.serviceId, orderId: order.orderId, targetLanguage: order.targetLanguage, jobDescription: order.jobDescription });
    this.logServiceEvent('SERVICE_DELIVERY_ENQUEUED', order, kit.kitId);
    await this.updateTransaction(order.orderId, 'PROCESSING', kit.kitId, order.serviceId);
    setImmediate(() => this.processKitDelivery(order, kit).catch((error: unknown) => {
      this.logServiceEvent('SERVICE_DELIVERY_ASYNC_FAILED', order, kit.kitId, { error: error instanceof Error ? error.message : String(error) }, true);
      void this.updateTransaction(order.orderId, 'DELIVERY_FAILED', kit.kitId, order.serviceId);
    }));
    return kit;
  }

  private async processKitDelivery(order: ServiceDeliveryOrder, kit: KitRecord): Promise<void> {
    await this.engine.generateKit(kit.kitId);
    const completed = await this.kits.requireKit(kit.kitId);

    if (completed.status === 'COMPLETED') {
      try {
        await this.sendDeliveryEmail(order, completed);
      } catch (error: unknown) {
        await this.updateTransaction(order.orderId, 'CREDIT_FAILED', kit.kitId, order.serviceId);
        this.logServiceEvent('SERVICE_DELIVERY_EMAIL_FAILED', order, kit.kitId, { error: error instanceof Error ? error.message : String(error) }, true);
        throw error;
      }
      await this.updateTransaction(order.orderId, 'APPROVED_CREDITED', kit.kitId, order.serviceId);
      this.monitoring?.trackServiceDeliveryCompleted(kit.kitId, order.userId, order.serviceId);
    } else if (completed.status === 'FAILED') {
      const failedMaterials = Object.entries(completed.materials).filter(([, value]) => value.status === 'FAILED').map(([key]) => key as never);
      await this.failures.createFailure({ serviceInstanceId: kit.kitId, orderId: order.orderId, userId: order.userId, serviceId: order.serviceId, failedMaterials, error: 'Service generation failed' });
      this.monitoring?.trackServiceDeliveryFailed(kit.kitId, order.orderId, 0, 'Service generation failed', order.serviceId);
      await this.updateTransaction(order.orderId, 'DELIVERY_FAILED', kit.kitId, order.serviceId);
    }
  }

  async resendDelivery(order: ServiceDeliveryOrder, kit: KitRecord): Promise<void> {
    if (kit.status === 'COMPLETED') await this.sendDeliveryEmail(order, kit);
  }

  async getKitProgress(kitId: string): Promise<KitRecord> {
    return this.kits.requireKit(kitId);
  }

  private async sendDeliveryEmail(order: ServiceDeliveryOrder, kit: KitRecord): Promise<void> {
    const deliverables = getDeliveryDocumentsForPlan(order.serviceId).map((document) => {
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
    const maxBytes = Number(process.env.SERVICE_EMAIL_ATTACHMENTS_MAX_BYTES ?? 7 * 1024 * 1024);
    if (totalBytes > maxBytes) throw new Error(`Service attachments exceed configured email budget (${maxBytes} bytes)`);
    const personalization = await this.getDeliveryPersonalization(order);
    await this.mail.sendKitDeliveryEmail({
      to: order.email,
      attachments,
      candidateName: personalization.candidateName,
      targetRole: personalization.targetRole,
      supportWhatsAppUrl: process.env.SUPPORT_WHATSAPP_URL,
      idempotencyKey: `service-delivery:${order.orderId}:${order.serviceId}`,
    });
  }

  private async getDeliveryPersonalization(order: ServiceDeliveryOrder): Promise<{ candidateName?: string; targetRole?: string }> {
    try {
      const context = await this.candidateService.getContext(order.resumeId, order.jobDescription);
      const name = this.readString(context.candidateData, 'name');
      const rawRole = this.readString(context.candidateData, 'title') || this.readString(context.candidateData, 'role');
      const targetRole = rawRole && rawRole.trim().toLowerCase() !== name.trim().toLowerCase() ? rawRole : undefined;
      return { candidateName: name || undefined, targetRole };
    } catch (error: unknown) {
      this.logger.warn(JSON.stringify({
        event: 'SERVICE_DELIVERY_PERSONALIZATION_UNAVAILABLE',
        resumeId: order.resumeId,
        error: error instanceof Error ? error.message : String(error),
      }));
      return {};
    }
  }

  private readString(value: Record<string, unknown>, key: string): string {
    return typeof value[key] === 'string' ? value[key] as string : '';
  }

  private async updateTransaction(orderId: string, status: string, kitId: string, serviceId: PlanId): Promise<void> {
    await this.client.send(new UpdateCommand({
      TableName: this.transactionsTable, Key: { paymentId: orderId },
      UpdateExpression: 'SET #status = :status, serviceInstanceId = :serviceInstanceId, serviceId = :serviceId, updatedAt = :updatedAt',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: { ':status': status, ':serviceInstanceId': kitId, ':serviceId': resolveServiceProductSnapshot(serviceId).productId, ':updatedAt': Date.now() },
    }));
  }

  private logServiceEvent(event: string, order: ServiceDeliveryOrder, serviceInstanceId: string, extra: Record<string, unknown> = {}, error = false): void {
    const product = resolveServiceProductSnapshot(order.serviceId);
    const payload = { event, serviceId: product.productId, serviceTitle: product.title, serviceKind: product.kind, serviceInstanceId, orderId: order.orderId, ...extra };
    (error ? this.logger.error : this.logger.log).call(this.logger, JSON.stringify(payload));
  }
}
