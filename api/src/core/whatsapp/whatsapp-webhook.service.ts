import { Inject, Injectable, Logger } from '@nestjs/common';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { timingSafeEqual } from 'node:crypto';
import { NormalizedWhatsappWebhook } from './whatsapp.types';
import { WhatsappFunnelService } from './whatsapp-funnel.service';

export interface WebhookResult { accepted: boolean; duplicate: boolean; eventId: string; }

@Injectable()
export class WhatsappWebhookService {
  private readonly logger = new Logger(WhatsappWebhookService.name);

  constructor(
    @Inject('DYNAMO_CLIENT') private readonly dynamo: DynamoDBDocumentClient,
    private readonly funnel: WhatsappFunnelService,
  ) {}

  async receive(webhook: NormalizedWhatsappWebhook, secret: string | undefined, options?: { waitForProcessing?: boolean }): Promise<WebhookResult> {
    if (!this.shouldSkipSecretValidation()) this.assertSecret(secret);
    const status = webhook.message ? 'RECEIVED' : 'IGNORED';
    const now = Math.floor(Date.now() / 1000);
    try {
      await this.dynamo.send(new PutCommand({
        TableName: this.tableName(),
        Item: {
          id: webhook.eventId,
          event: webhook.event,
          instance: webhook.instance,
          messageId: webhook.messageId ?? null,
          message: webhook.message ?? null,
          status,
          createdAt: now * 1000,
          ttl: now + this.retentionSeconds(),
        },
        ConditionExpression: 'attribute_not_exists(id)',
      }));
      this.logger.log(JSON.stringify({ event: 'WHATSAPP_WEBHOOK_RECEIVED', eventId: webhook.eventId, status }));
      if (webhook.message) {
        // TODO: substituir pelo enqueue em BullMQ/Redis quando o worker assíncrono for criado.
        const processing = this.funnel.process(webhook.message).catch((error: unknown) => this.logger.error(`Falha no funil WhatsApp: ${error instanceof Error ? error.message : 'unknown'}`));
        if (options?.waitForProcessing) await processing;
      }
      return { accepted: true, duplicate: false, eventId: webhook.eventId };
    } catch (error) {
      if (this.isConditionalFailure(error)) return { accepted: true, duplicate: true, eventId: webhook.eventId };
      throw error;
    }
  }

  private assertSecret(received: string | undefined): void {
    const expected = process.env.WHATSAPP_WEBHOOK_SECRET;
    if (!expected || !received) throw new Error('WHATSAPP_WEBHOOK_UNAUTHORIZED');
    const a = Buffer.from(expected); const b = Buffer.from(received);
    if (a.length !== b.length || !timingSafeEqual(a, b)) throw new Error('WHATSAPP_WEBHOOK_UNAUTHORIZED');
  }
  private shouldSkipSecretValidation(): boolean {
    return (process.env.WHATSAPP_WEBHOOK_SKIP_AUTH ?? '').trim().toLowerCase() === 'true';
  }
  private tableName(): string { return process.env.TABLE_WHATSAPP_WEBHOOK_INBOX ?? 'applin-whatsapp-webhook-inbox-dev'; }
  private retentionSeconds(): number { const days = Number.parseInt(process.env.WHATSAPP_WEBHOOK_RETENTION_DAYS ?? '30', 10); return (Number.isFinite(days) && days > 0 ? days : 30) * 86400; }
  private isConditionalFailure(error: unknown): boolean { return typeof error === 'object' && error !== null && (error as { name?: string }).name === 'ConditionalCheckFailedException'; }
}
