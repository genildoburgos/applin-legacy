import { Injectable, Logger } from '@nestjs/common';
import { TelegramService } from '../../infrastructure/telegram/telegram.service';
import {
  OperationalEventInput,
  OperationalEventLevel,
  RecentOperationalEvent,
} from './operational-event.types';
import { RequestContext } from '../request-context/request-context';

@Injectable()
export class OperationalEventsService {
  private static readonly DEFAULT_BUFFER_SIZE = 100;
  private static readonly DEFAULT_RECENT_LIMIT = 30;
  private static readonly MAX_EVENT_LENGTH = 80;
  private static readonly MAX_MESSAGE_LENGTH = 220;
  private static readonly MAX_USER_ID_LENGTH = 120;
  private static readonly MAX_EMAIL_LENGTH = 180;

  private readonly logger = new Logger(OperationalEventsService.name);
  private readonly capacity = this.resolveCapacity();
  private readonly buffer: Array<RecentOperationalEvent | undefined> =
    new Array<RecentOperationalEvent | undefined>(this.capacity);
  private nextIndex = 0;
  private currentSize = 0;

  constructor(private readonly telegramService: TelegramService) {}

  emit(input: OperationalEventInput): RecentOperationalEvent {
    const normalized = this.normalize(input);
    this.push(normalized);

    if (this.shouldSendToTelegram(normalized, input.critical)) {
      void this.sendToTelegram(normalized);
    }

    return normalized;
  }

  getRecent(limit = OperationalEventsService.DEFAULT_RECENT_LIMIT): RecentOperationalEvent[] {
    if (this.currentSize === 0) {
      return [];
    }

    const safeLimit = Math.min(Math.max(limit, 1), this.currentSize);
    const events: RecentOperationalEvent[] = [];

    for (let index = 0; index < safeLimit; index += 1) {
      const pointer =
        (this.nextIndex - 1 - index + this.capacity) % this.capacity;
      const item = this.buffer[pointer];
      if (item) {
        events.push(item);
      }
    }

    return events;
  }

  private push(event: RecentOperationalEvent): void {
    this.buffer[this.nextIndex] = event;
    this.nextIndex = (this.nextIndex + 1) % this.capacity;
    if (this.currentSize < this.capacity) {
      this.currentSize += 1;
    }
  }

  private normalize(input: OperationalEventInput): RecentOperationalEvent {
    const actor = this.resolveActor(input);
    const normalized: RecentOperationalEvent = {
      timestamp: this.normalizeTimestamp(input.timestamp),
      event: this.limitText(
        input.event,
        OperationalEventsService.MAX_EVENT_LENGTH,
        'OPERATIONAL_EVENT',
      ),
      level: this.normalizeLevel(input.level),
      message: this.limitText(
        input.message,
        OperationalEventsService.MAX_MESSAGE_LENGTH,
        'no_message',
      ),
      requestId: this.normalizeOptionalText(input.requestId, 120),
      statusCode: this.normalizeStatusCode(input.statusCode),
    };

    if (actor.userId) {
      normalized.userId = actor.userId;
    }
    if (actor.userEmailMasked) {
      normalized.userEmailMasked = actor.userEmailMasked;
    }

    return normalized;
  }

  private resolveActor(input: OperationalEventInput): {
    userId?: string;
    userEmailMasked?: string;
  } {
    const explicitUserId = this.normalizeOptionalText(
      input.userId,
      OperationalEventsService.MAX_USER_ID_LENGTH,
    );
    const contextUserId = this.normalizeOptionalText(
      RequestContext.getUserId(),
      OperationalEventsService.MAX_USER_ID_LENGTH,
    );

    const explicitEmail = this.normalizeOptionalText(
      input.userEmailMasked,
      OperationalEventsService.MAX_EMAIL_LENGTH,
    );
    const contextEmail = this.normalizeOptionalText(
      RequestContext.getUserEmail(),
      OperationalEventsService.MAX_EMAIL_LENGTH,
    );

    return {
      userId: explicitUserId ?? contextUserId,
      userEmailMasked: this.maskEmail(explicitEmail ?? contextEmail),
    };
  }

  private normalizeTimestamp(timestamp?: string): string {
    if (!timestamp) {
      return new Date().toISOString();
    }

    const parsed = new Date(timestamp);
    if (Number.isNaN(parsed.getTime())) {
      return new Date().toISOString();
    }

    return parsed.toISOString();
  }

  private normalizeLevel(level: OperationalEventLevel): OperationalEventLevel {
    if (level === 'warn' || level === 'error') {
      return level;
    }
    return 'info';
  }

  private normalizeOptionalText(
    value: string | undefined,
    maxLength: number,
  ): string | undefined {
    if (!value) {
      return undefined;
    }
    const normalized = value.replace(/\s+/g, ' ').trim();
    if (normalized.length === 0) {
      return undefined;
    }
    return normalized.slice(0, maxLength);
  }

  private limitText(value: string, maxLength: number, fallback: string): string {
    const normalized = value.replace(/\s+/g, ' ').trim();
    if (normalized.length === 0) {
      return fallback;
    }
    return normalized.slice(0, maxLength);
  }

  private normalizeStatusCode(statusCode?: number): number | undefined {
    if (typeof statusCode !== 'number' || !Number.isInteger(statusCode)) {
      return undefined;
    }
    if (statusCode < 100 || statusCode > 599) {
      return undefined;
    }
    return statusCode;
  }

  private maskEmail(email: string | undefined): string | undefined {
    if (!email) {
      return undefined;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const separatorIndex = normalizedEmail.indexOf('@');
    if (separatorIndex <= 0 || separatorIndex === normalizedEmail.length - 1) {
      return undefined;
    }

    const localPart = normalizedEmail.slice(0, separatorIndex);
    const domainPart = normalizedEmail.slice(separatorIndex + 1);
    const domainLabels = domainPart
      .split('.')
      .map((label) => label.trim())
      .filter((label) => label.length > 0);

    if (domainLabels.length === 0) {
      return undefined;
    }

    const localMasked = `${localPart.slice(0, Math.min(2, localPart.length))}***`;
    const firstDomain = domainLabels[0];
    const firstDomainMasked = `${firstDomain.slice(0, Math.min(2, firstDomain.length))}***`;

    if (domainLabels.length === 1) {
      return `${localMasked}@${firstDomainMasked}`;
    }

    return `${localMasked}@${firstDomainMasked}.${domainLabels
      .slice(1)
      .join('.')}`;
  }

  private shouldSendToTelegram(
    event: RecentOperationalEvent,
    critical?: boolean,
  ): boolean {
    // 404s are expected noise (favicon, crawlers, user typos).
    // They stay in the in-memory buffer but should not flood Telegram.
    if (event.statusCode === 404) {
      return false;
    }

    if (event.event?.startsWith('BILLING_')) {
      return true;
    }

    return critical === true || event.level === 'warn' || event.level === 'error';
  }

  private async sendToTelegram(event: RecentOperationalEvent): Promise<void> {
    try {
      await this.telegramService.sendOperationalEvent(event);
    } catch (error: unknown) {
      this.logger.warn(
        JSON.stringify({
          event: 'OPERATIONAL_EVENT_TELEGRAM_FAILED',
          operationalEvent: event.event,
          level: event.level,
          reason: this.serializeError(error),
        }),
      );
    }
  }

  private serializeError(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }
    if (typeof error === 'string') {
      return error;
    }
    if (typeof error === 'object' && error !== null) {
      try {
        return JSON.stringify(error);
      } catch {
        return '[unserializable_error]';
      }
    }
    return String(error);
  }

  private resolveCapacity(): number {
    const raw = Number.parseInt(
      process.env.OPERATIONAL_EVENTS_BUFFER_SIZE ??
        `${OperationalEventsService.DEFAULT_BUFFER_SIZE}`,
      10,
    );
    if (!Number.isFinite(raw) || raw <= 0) {
      return OperationalEventsService.DEFAULT_BUFFER_SIZE;
    }
    return Math.floor(raw);
  }
}
