import { ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { TelegramService } from '../telegram.service';

describe('TelegramService', () => {
  let service: TelegramService;
  let config: Record<string, string | undefined>;
  let fetchMock: jest.Mock;

  beforeEach(async () => {
    jest.clearAllMocks();
    config = {
      TELEGRAM_BOT_TOKEN: 'token-value',
      TELEGRAM_AUDIT_CHAT_ID: '-100123456789',
    };
    fetchMock = jest.fn();
    (global as unknown as { fetch: jest.Mock }).fetch = fetchMock;

    const moduleRef = await Test.createTestingModule({
      providers: [
        TelegramService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => config[key]),
          },
        },
      ],
    }).compile();

    service = moduleRef.get(TelegramService);
  });

  it('returns enabled status when token and chat are configured', () => {
    expect(service.getStatus()).toEqual({
      enabled: true,
      tokenConfigured: true,
      chatIdConfigured: true,
      alertBotEnabled: false,
      alertBotTokenConfigured: false,
      alertBotChatIdConfigured: false,
    });
  });

  it('returns enabled status for both bots when alert bot config is also provided', async () => {
    config.TELEGRAM_ALERT_BOT_TOKEN = 'alert-token-value';
    config.TELEGRAM_ALERT_CHAT_ID = '-100987654321';
    
    const moduleRef = await Test.createTestingModule({
      providers: [
        TelegramService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => config[key]),
          },
        },
      ],
    }).compile();
    const dualService = moduleRef.get(TelegramService);

    expect(dualService.getStatus()).toEqual({
      enabled: true,
      tokenConfigured: true,
      chatIdConfigured: true,
      alertBotEnabled: true,
      alertBotTokenConfigured: true,
      alertBotChatIdConfigured: true,
    });
  });

  it('throws controlled error when token is missing', async () => {
    config.TELEGRAM_BOT_TOKEN = undefined;
    const moduleRef = await Test.createTestingModule({
      providers: [
        TelegramService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => config[key]),
          },
        },
      ],
    }).compile();
    const missingTokenService = moduleRef.get(TelegramService);

    await expect(missingTokenService.sendTestMessage()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it('throws controlled error when chatId is missing', async () => {
    config.TELEGRAM_AUDIT_CHAT_ID = undefined;
    const moduleRef = await Test.createTestingModule({
      providers: [
        TelegramService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => config[key]),
          },
        },
      ],
    }).compile();
    const missingChatService = moduleRef.get(TelegramService);

    await expect(missingChatService.sendTestMessage()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it('sends a telegram test message successfully', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        ok: true,
        result: { message_id: 42 },
      }),
    });

    const result = await service.sendTestMessage();

    expect(result).toEqual({ sent: true, messageId: 42 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain('https://api.telegram.org/bot');
    expect(fetchMock.mock.calls[0][0]).toContain('sendMessage');
  });

  it('throws controlled error when telegram provider returns non-ok', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 401,
      json: jest.fn().mockResolvedValue({
        ok: false,
        description: 'Unauthorized',
      }),
    });

    await expect(service.sendTestMessage()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it('includes user identity lines for operational events when present', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        ok: true,
        result: { message_id: 77 },
      }),
    });

    await service.sendOperationalEvent({
      timestamp: '2026-05-15T10:00:00.000Z',
      event: 'HTTP_EXCEPTION',
      level: 'error',
      message: 'INTERNAL_ERROR: Internal server error',
      requestId: 'req-abc',
      userId: 'usr-123',
      userEmailMasked: 'jo***@ex***.com',
      statusCode: 500,
    });

    const payload = JSON.parse(fetchMock.mock.calls[0][1].body as string) as {
      text: string;
    };
    expect(payload.text).toContain('userId: usr-123');
    expect(payload.text).toContain('userEmail: jo***@ex***.com');
  });

  it('does not include user identity lines for operational events when absent', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        ok: true,
        result: { message_id: 78 },
      }),
    });

    await service.sendOperationalEvent({
      timestamp: '2026-05-15T10:00:00.000Z',
      event: 'HTTP_4XX',
      level: 'warn',
      message: 'NOT_FOUND: Resource not found',
      requestId: 'req-def',
      statusCode: 404,
    });

    const payload = JSON.parse(fetchMock.mock.calls[0][1].body as string) as {
      text: string;
    };
    expect(payload.text).not.toContain('userId:');
    expect(payload.text).not.toContain('userEmail:');
  });

  it('routes BILLING_ events to alert bot if configured', async () => {
    config.TELEGRAM_ALERT_BOT_TOKEN = 'alert-token';
    config.TELEGRAM_ALERT_CHAT_ID = 'alert-chat';

    const moduleRef = await Test.createTestingModule({
      providers: [
        TelegramService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => config[key]),
          },
        },
      ],
    }).compile();
    const dualService = moduleRef.get(TelegramService);

    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        ok: true,
        result: { message_id: 99 },
      }),
    });

    await dualService.sendOperationalEvent({
      timestamp: '2026-05-15T10:00:00.000Z',
      event: 'BILLING_PAYMENT_RECEIVED',
      level: 'info',
      message: 'Payment of $10.00 confirmed',
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain('https://api.telegram.org/botalert-token/sendMessage');
    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string);
    expect(body.chat_id).toBe('alert-chat');
    expect(body.text).toContain('🔔 [ALERTA]');
  });

  it('falls back to default bot/chat for BILLING_ events if alert bot is not configured', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        ok: true,
        result: { message_id: 100 },
      }),
    });

    await service.sendOperationalEvent({
      timestamp: '2026-05-15T10:00:00.000Z',
      event: 'BILLING_PAYMENT_RECEIVED',
      level: 'info',
      message: 'Payment of $10.00 confirmed',
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain('https://api.telegram.org/bottoken-value/sendMessage');
    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string);
    expect(body.chat_id).toBe('-100123456789');
    expect(body.text).toContain('🔔 [ALERTA]');
  });

  it('routes sendUserFeedback to alert bot if configured', async () => {
    config.TELEGRAM_ALERT_BOT_TOKEN = 'alert-token';
    config.TELEGRAM_ALERT_CHAT_ID = 'alert-chat';

    const moduleRef = await Test.createTestingModule({
      providers: [
        TelegramService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => config[key]),
          },
        },
      ],
    }).compile();
    const dualService = moduleRef.get(TelegramService);

    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        ok: true,
        result: { message_id: 101 },
      }),
    });

    await dualService.sendUserFeedback({
      type: 'feedback',
      message: 'Excellent platform!',
      userId: 'usr-1',
      userEmail: 'user@example.com',
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain('https://api.telegram.org/botalert-token/sendMessage');
    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string);
    expect(body.chat_id).toBe('alert-chat');
  });
});
