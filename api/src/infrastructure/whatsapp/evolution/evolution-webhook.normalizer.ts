import { Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { IncomingWhatsappMessage, NormalizedWhatsappWebhook } from '../../../core/whatsapp/whatsapp.types';

@Injectable()
export class EvolutionWebhookNormalizer {
  normalize(payload: unknown, routeEvent?: string): NormalizedWhatsappWebhook {
    const body = this.record(payload);
    const data = this.record(Array.isArray(body.data) ? body.data[0] : body.data);
    const event = this.normalizeEvent(routeEvent ?? this.text(body.event) ?? 'UNKNOWN');
    const instance = this.text(body.instance) ?? 'unknown';
    const key = this.record(data.key);
    const messageId = this.text(key.id);
    const fingerprint = createHash('sha256').update(JSON.stringify(payload)).digest('hex');
    const eventId = `${instance}:${event}:${messageId ?? fingerprint}`;
    const message = this.toMessage({ body, data, key, event, instance, eventId, messageId });
    return { instance, event, eventId, messageId, message };
  }

  private toMessage(input: { body: Record<string, unknown>; data: Record<string, unknown>; key: Record<string, unknown>; event: string; instance: string; eventId: string; messageId?: string }): IncomingWhatsappMessage | undefined {
    if (!input.messageId || input.key.fromMe === true) return undefined;
    const sender = this.text(input.key.remoteJid);
    const text = this.extractText(input.data.message);
    if (!sender || !text) return undefined;
    return { instance: input.instance, event: input.event, eventId: input.eventId, messageId: input.messageId, sender, pushName: this.text(input.data.pushName) ?? this.text(input.body.pushName), text, fromMe: false };
  }

  private extractText(value: unknown): string | undefined {
    const message = this.record(value);
    const direct = this.text(message.conversation) ?? this.text(this.record(message.extendedTextMessage).text);
    if (direct) return direct;
    for (const type of ['imageMessage', 'videoMessage', 'documentMessage']) {
      const caption = this.text(this.record(message[type]).caption);
      if (caption) return caption;
    }
    return undefined;
  }

  private record(value: unknown): Record<string, unknown> { return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}; }
  private text(value: unknown): string | undefined { return typeof value === 'string' && value.trim() ? value.trim() : undefined; }
  private normalizeEvent(value: string): string { return value.toUpperCase().replace(/[^A-Z0-9_-]/g, '_').slice(0, 80); }
}
