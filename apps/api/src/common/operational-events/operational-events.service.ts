import { Injectable, Logger } from '@nestjs/common';
import { TelegramService } from '../../infrastructure/telegram/telegram.service';
import {
  OperationalEventInput,
  OperationalEventLevel,
  RecentOperationalEvent,
} from './operational-event.types';

@Injectable()
export class OperationalEventsService {
  private static readonly DEFAULT_BUFFER_SIZE = 100;
  private static readonly DEFAULT_RECENT_LIMIT = 30;
  private static readonly MAX_EVENT_LENGTH = 80;
  private static readonly MAX_MESSAGE_LENGTH = 220;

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
    return {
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

  private shouldSendToTelegram(
    event: RecentOperationalEvent,
    critical?: boolean,
  ): boolean {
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
