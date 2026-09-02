import { Inject, Injectable, Logger } from '@nestjs/common';
import { DynamoDBDocumentClient, DeleteCommand, UpdateCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { IncomingWhatsappMessage, WhatsappInboxStatus } from './whatsapp.types';
import type { WhatsappProvider } from './interfaces/whatsapp-provider';

@Injectable()
export class WhatsappFunnelService {
  private readonly logger = new Logger(WhatsappFunnelService.name);
  private readonly presentation = 'Olá! Eu sou o Applin. Posso ajudar você a conhecer nossos recursos. 😊';

  constructor(
    @Inject('DYNAMO_CLIENT') private readonly dynamo: DynamoDBDocumentClient,
    @Inject('WHATSAPP_PROVIDER') private readonly provider: WhatsappProvider,
  ) {}

  async process(message: IncomingWhatsappMessage): Promise<void> {
    await this.updateStatus(message.eventId, 'PROCESSING');
    const markerId = `contact:${message.instance}:${message.sender}`;
    try {
      await this.dynamo.send(new PutCommand({ TableName: this.tableName(), Item: { id: markerId, entityType: 'CONTACT_PRESENTATION_MARKER', status: 'IGNORED', createdAt: Date.now() }, ConditionExpression: 'attribute_not_exists(id)' }));
      await this.provider.sendText(message.instance, this.recipientNumber(message.sender), this.presentation);
      await this.updateStatus(message.eventId, 'PROCESSED');
    } catch (error) {
      if (this.isConditionalFailure(error)) {
        await this.updateStatus(message.eventId, 'IGNORED');
        return;
      }
      await this.dynamo.send(new DeleteCommand({ TableName: this.tableName(), Key: { id: markerId } })).catch(() => undefined);
      await this.updateStatus(message.eventId, 'FAILED');
      this.logger.error(`Falha ao enviar apresentação para ${message.instance}:${message.sender}`);
    }
  }

  private async updateStatus(eventId: string, status: WhatsappInboxStatus): Promise<void> { await this.dynamo.send(new UpdateCommand({ TableName: this.tableName(), Key: { id: eventId }, UpdateExpression: 'SET #status = :status, updatedAt = :updatedAt', ExpressionAttributeNames: { '#status': 'status' }, ExpressionAttributeValues: { ':status': status, ':updatedAt': Date.now() } })); }
  private tableName(): string { return process.env.TABLE_WHATSAPP_WEBHOOK_INBOX ?? 'applin-whatsapp-webhook-inbox-dev'; }
  private recipientNumber(sender: string): string { return sender.replace(/@(s\.whatsapp\.net|g\.us)$/, ''); }
  private isConditionalFailure(error: unknown): boolean { return typeof error === 'object' && error !== null && (error as { name?: string }).name === 'ConditionalCheckFailedException'; }
}
