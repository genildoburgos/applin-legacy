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
});
