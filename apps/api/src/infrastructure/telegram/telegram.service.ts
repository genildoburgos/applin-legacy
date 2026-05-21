import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RecentOperationalEvent } from '../../common/operational-events/operational-event.types';

interface TelegramSendMessageResult {
  message_id?: number;
}

interface TelegramSendMessageResponse {
  ok: boolean;
  description?: string;
  result?: TelegramSendMessageResult;
}

export interface TelegramStatus {
  enabled: boolean;
  tokenConfigured: boolean;
  chatIdConfigured: boolean;
}

@Injectable()
export class TelegramService {
  private static readonly DEFAULT_TIMEOUT_MS = 8000;

  private readonly logger = new Logger(TelegramService.name);
  private readonly botToken?: string;
  private readonly defaultChatId?: string;
  private readonly timeoutMs: number;

  constructor(private readonly configService: ConfigService) {
    this.botToken = this.configService.get<string>('TELEGRAM_BOT_TOKEN')?.trim();
    this.defaultChatId = this.configService
      .get<string>('TELEGRAM_AUDIT_CHAT_ID')
      ?.trim();
    const configuredTimeout = Number.parseInt(
      this.configService.get<string>('TELEGRAM_TIMEOUT_MS') ??
        `${TelegramService.DEFAULT_TIMEOUT_MS}`,
      10,
    );
    this.timeoutMs =
      Number.isFinite(configuredTimeout) && configuredTimeout > 0
        ? configuredTimeout
        : TelegramService.DEFAULT_TIMEOUT_MS;
  }

  getStatus(): TelegramStatus {
    const tokenConfigured = Boolean(this.botToken);
    const chatIdConfigured = Boolean(this.defaultChatId);
    return {
      enabled: tokenConfigured && chatIdConfigured,
      tokenConfigured,
      chatIdConfigured,
    };
  }

  async sendTestMessage(): Promise<{ sent: true; messageId: number | null }> {
    const status = this.getStatus();
    if (!status.enabled || !this.defaultChatId) {
      throw new ServiceUnavailableException('Telegram is not fully configured');
    }

    const payload = {
      chat_id: this.defaultChatId,
      text: `APPLIN telegram test message | ${new Date().toISOString()}`,
      disable_notification: true,
    };

    const responseBody = await this.send(payload);
    return {
      sent: true,
      messageId: responseBody?.result?.message_id ?? null,
    };
  }

  async sendOperationalEvent(
    event: RecentOperationalEvent,
  ): Promise<{ sent: true; messageId: number | null }> {
    const status = this.getStatus();
    if (!status.enabled || !this.defaultChatId) {
      throw new ServiceUnavailableException('Telegram is not fully configured');
    }

    const levelTag = event.level.toUpperCase();
    const lines = [
      `[APPLIN][${levelTag}] ${event.event}`,
      event.message,
      `at: ${event.timestamp}`,
    ];

    if (typeof event.statusCode === 'number') {
      lines.push(`statusCode: ${event.statusCode}`);
    }
    if (event.requestId) {
      lines.push(`requestId: ${event.requestId}`);
    }
    if (event.userId) {
      lines.push(`userId: ${event.userId}`);
    }
    if (event.userEmailMasked) {
      lines.push(`userEmail: ${event.userEmailMasked}`);
    }

    const payload = {
      chat_id: this.defaultChatId,
      text: lines.join('\n'),
      disable_web_page_preview: true,
    };

    const responseBody = await this.send(payload);
    return {
      sent: true,
      messageId: responseBody?.result?.message_id ?? null,
    };
  }

  async sendUserFeedback(
    data: { type: string; message: string; userId?: string; userEmail?: string }
  ): Promise<{ sent: true; messageId: number | null }> {
    const status = this.getStatus();
    if (!status.enabled || !this.defaultChatId) {
      this.logger.warn('Telegram is not fully configured to send user feedback');
      throw new ServiceUnavailableException('Telegram is not fully configured');
    }

    const lines = [
      `📢 <b>NOVO FEEDBACK DE USUÁRIO</b>`,
      ``,
      `<b>Tipo:</b> ${data.type}`,
      `<b>Mensagem:</b>`,
      `<i>${data.message}</i>`,
      ``,
    ];

    if (data.userId) {
      lines.push(`<b>UserID:</b> <code>${data.userId}</code>`);
    }
    if (data.userEmail) {
      lines.push(`<b>E-mail:</b> ${data.userEmail}`);
    }

    const payload = {
      chat_id: this.defaultChatId,
      text: lines.join('\n'),
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    };

    const responseBody = await this.send(payload);
    return {
      sent: true,
      messageId: responseBody?.result?.message_id ?? null,
    };
  }

  private async send(
    payload: Record<string, string | boolean | number>,
  ): Promise<TelegramSendMessageResponse> {
    if (!this.botToken) {
      throw new ServiceUnavailableException('Telegram is not fully configured');
    }

    const abortController = new AbortController();
    const timeout = setTimeout(() => abortController.abort(), this.timeoutMs);

    let response: Response;
    try {
      response = await fetch(`https://api.telegram.org/bot${this.botToken}/sendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: abortController.signal,
      });
    } catch (error: unknown) {
      const reason =
        error instanceof Error && error.name === 'AbortError'
          ? 'timeout'
          : 'request_failed';
      this.logger.warn(
        JSON.stringify({
          event: 'TELEGRAM_SEND_FAILED',
          reason,
        }),
      );
      throw new ServiceUnavailableException('Failed to deliver Telegram message');
    } finally {
      clearTimeout(timeout);
    }

    const responseBody = await this.safeParseJson(response);
    if (!response.ok || !responseBody?.ok) {
      this.logger.warn(
        JSON.stringify({
          event: 'TELEGRAM_SEND_FAILED',
          statusCode: response.status,
          providerDescription: responseBody?.description ?? null,
        }),
      );
      throw new ServiceUnavailableException('Failed to deliver Telegram message');
    }

    return responseBody;
  }

  private async safeParseJson(
    response: Response,
  ): Promise<TelegramSendMessageResponse | null> {
    try {
      return (await response.json()) as TelegramSendMessageResponse;
    } catch {
      return null;
    }
  }
}
