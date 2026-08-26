import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { DynamoDBDocumentClient, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { KitRepository } from './kit.repository';
import { DeliveryFailureRepository } from './dlq.repository';
import { KitEngineService } from './kit-engine.service';
import { MailService } from '../../infrastructure/mail/mail.service';
import { S3Service } from '../../infrastructure/aws/s3/s3.service';
import { getMaterialsForPlan, MaterialType, type PlanId } from './catalog/plan.catalog';
import type { KitRecord } from './interfaces/kit.interfaces';
import { MonitoringService } from '../monitoring/monitoring.service';

export interface KitDeliveryOrder { orderId: string; userId: string; email: string; resumeId: string; planId: PlanId; targetLanguage?: 'pt' | 'en' | 'es'; }

const MATERIAL_LABELS: Partial<Record<MaterialType, string>> = {
  OPTIMIZED_RESUME: 'Currículo otimizado', ATS_TEMPLATES: 'Modelos ATS', PDF: 'Currículo em PDF', DOCX: 'Currículo em DOCX',
  ADAPTED_RESUME: 'Currículo adaptado à vaga', COMPATIBILITY_REPORT: 'Relatório de compatibilidade ATS', WHATSAPP_MESSAGE: 'Mensagem para WhatsApp',
  EMAIL_TEXT: 'Texto de e-mail', COVER_LETTER: 'Carta de apresentação', INTERVIEW_QUESTIONS: 'Perguntas de entrevista', SUGGESTED_ANSWERS: 'Respostas sugeridas',
  OBJECTIONS: 'Objeções e contra-argumentos', PERSONAL_PITCH_30S: 'Pitch pessoal de 30 segundos', PERSONAL_PITCH_60S: 'Pitch pessoal de 60 segundos',
};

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
    @Optional() private readonly monitoring?: MonitoringService,
  ) {}

  async dispatchKitDelivery(order: KitDeliveryOrder): Promise<KitRecord> {
    const existing = await this.kits.findByOrderId(order.orderId);
    if (existing) {
      if (existing.status === 'COMPLETED') await this.sendDeliveryEmail(order, existing);
      return existing;
    }
    const kit = await this.kits.createKit({ resumeId: order.resumeId, userId: order.userId, planId: order.planId, orderId: order.orderId, targetLanguage: order.targetLanguage });
    this.logger.log(JSON.stringify({ event: 'KIT_DELIVERY_DISPATCHED', kitId: kit.kitId, orderId: order.orderId, userId: order.userId }));
    await this.updateTransaction(order.orderId, 'PROCESSING', kit.kitId);
    await this.processKitDelivery(order, kit);
    return this.kits.requireKit(kit.kitId);
  }

  async enqueueKitDelivery(order: KitDeliveryOrder): Promise<KitRecord> {
    const existing = await this.kits.findByOrderId(order.orderId);
    if (existing) return existing;
    const kit = await this.kits.createKit({ resumeId: order.resumeId, userId: order.userId, planId: order.planId, orderId: order.orderId, targetLanguage: order.targetLanguage });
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

  /** URLs dos materiais concluídos, útil para o endpoint manual de teste. */
  async getMaterialLinks(planId: PlanId, kit: KitRecord): Promise<Array<{ materialType: MaterialType; url: string }>> {
    const expiresIn = Number(process.env.KIT_DOWNLOAD_URL_EXPIRES_SECONDS ?? 900);
    const completed = getMaterialsForPlan(planId).filter((materialType) => {
      const material = kit.materials[materialType];
      return material?.status === 'COMPLETED' && material.s3Key &&
        ![MaterialType.COMPATIBILITY_REPORT, MaterialType.WHATSAPP_MESSAGE, MaterialType.EMAIL_TEXT, MaterialType.COVER_LETTER,
          MaterialType.INTERVIEW_QUESTIONS, MaterialType.SUGGESTED_ANSWERS, MaterialType.OBJECTIONS,
          MaterialType.PERSONAL_PITCH_30S, MaterialType.PERSONAL_PITCH_60S].includes(materialType);
    }).map((materialType) => ({ materialType, key: kit.materials[materialType].s3Key as string }));
    const aggregateKeys = planId === 'CURRICULUM_PRO' ? [] : [
      { materialType: planId === 'INTERVIEW_KIT' ? MaterialType.INTERVIEW_QUESTIONS : MaterialType.COMPATIBILITY_REPORT,
        key: `kits/${kit.kitId}/${planId === 'INTERVIEW_KIT' ? 'interview-materials' : 'application-materials'}.pdf` },
    ];
    const all = [...completed, ...aggregateKeys];
    const urls = await Promise.all(all.map(({ key }) => this.s3.getPresignedDownloadUrl(key, expiresIn)));
    return all.map(({ materialType }, index) => ({ materialType, url: urls[index] }));
  }

  private async sendDeliveryEmail(order: KitDeliveryOrder, kit: KitRecord): Promise<void> {
    const deliverables = getMaterialsForPlan(order.planId).filter((materialType) => ![
      MaterialType.COMPATIBILITY_REPORT, MaterialType.WHATSAPP_MESSAGE, MaterialType.EMAIL_TEXT, MaterialType.COVER_LETTER,
      MaterialType.INTERVIEW_QUESTIONS, MaterialType.SUGGESTED_ANSWERS, MaterialType.OBJECTIONS,
      MaterialType.PERSONAL_PITCH_30S, MaterialType.PERSONAL_PITCH_60S,
    ].includes(materialType)).map((materialType) => {
      const material = kit.materials[materialType];
      if (!material || material.status !== 'COMPLETED' || !material.s3Key) {
        throw new Error(`Material ${materialType} is missing from completed kit ${kit.kitId}`);
      }
      return { label: MATERIAL_LABELS[materialType] ?? materialType, key: material.s3Key };
    });
    if (order.planId !== 'CURRICULUM_PRO') {
      const key = `kits/${kit.kitId}/${order.planId === 'INTERVIEW_KIT' ? 'interview-materials' : 'application-materials'}.pdf`;
      deliverables.push({ label: order.planId === 'INTERVIEW_KIT' ? 'Materiais de entrevista (PDF)' : 'Materiais de candidatura (PDF)', key });
    }
    const attachments = await Promise.all(deliverables.map(async ({ label, key }) => {
      const content = await this.s3.getObjectBuffer(key);
      return {
        filename: key.split('/').pop() ?? 'material.pdf',
        contentType: key.endsWith('.docx') ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'application/pdf',
        content, label, sizeBytes: content.byteLength,
      };
    }));
    const totalBytes = attachments.reduce((total, item) => total + item.content.byteLength, 0);
    const maxBytes = Number(process.env.KIT_EMAIL_ATTACHMENTS_MAX_BYTES ?? 7 * 1024 * 1024);
    if (totalBytes > maxBytes) throw new Error(`Kit attachments exceed configured email budget (${maxBytes} bytes)`);
    const accessUrl = await this.s3.getPresignedDownloadUrl(
      order.planId === 'CURRICULUM_PRO' ? deliverables[0].key : deliverables[deliverables.length - 1].key,
      Number(process.env.KIT_DOWNLOAD_URL_EXPIRES_SECONDS ?? 900),
    );
    await this.mail.sendKitDeliveryEmail({ to: order.email, attachments, accessUrl, idempotencyKey: `kit-delivery:${order.orderId}` });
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
