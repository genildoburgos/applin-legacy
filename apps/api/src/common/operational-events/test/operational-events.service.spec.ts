import { Test } from '@nestjs/testing';
import { TelegramService } from '../../../infrastructure/telegram/telegram.service';
import { RequestContext } from '../../request-context/request-context';
import { OperationalEventsService } from '../operational-events.service';

describe('OperationalEventsService', () => {
  const telegramServiceMock = {
    sendOperationalEvent: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    delete process.env.OPERATIONAL_EVENTS_BUFFER_SIZE;
  });

  it('keeps a circular in-memory buffer with newest-first order and drops oldest events', async () => {
    process.env.OPERATIONAL_EVENTS_BUFFER_SIZE = '3';
    const moduleRef = await Test.createTestingModule({
      providers: [
        OperationalEventsService,
        {
          provide: TelegramService,
          useValue: telegramServiceMock,
        },
      ],
    }).compile();

    const service = moduleRef.get(OperationalEventsService);

    service.emit({ event: 'E1', level: 'info', message: 'first' });
    service.emit({ event: 'E2', level: 'info', message: 'second' });
    service.emit({ event: 'E3', level: 'info', message: 'third' });
    service.emit({ event: 'E4', level: 'info', message: 'fourth' });

    const recent = service.getRecent(10);

    expect(recent).toHaveLength(3);
    expect(recent.map((item) => item.event)).toEqual(['E4', 'E3', 'E2']);
  });

  it('sends warn/error events to telegram in best-effort mode', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        OperationalEventsService,
        {
          provide: TelegramService,
          useValue: telegramServiceMock,
        },
      ],
    }).compile();

    const service = moduleRef.get(OperationalEventsService);
    telegramServiceMock.sendOperationalEvent.mockRejectedValueOnce(
      new Error('telegram offline'),
    );

    expect(() =>
      service.emit({
        event: 'HTTP_5XX',
        level: 'error',
        message: 'Request failed',
        requestId: 'req-1',
        statusCode: 500,
      }),
    ).not.toThrow();

    expect(telegramServiceMock.sendOperationalEvent).toHaveBeenCalledTimes(1);
    expect(service.getRecent(1)[0]).toMatchObject({
      event: 'HTTP_5XX',
      level: 'error',
      requestId: 'req-1',
      statusCode: 500,
    });
  });

  it('persists explicit actor identity and masks email', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        OperationalEventsService,
        {
          provide: TelegramService,
          useValue: telegramServiceMock,
        },
      ],
    }).compile();

    const service = moduleRef.get(OperationalEventsService);

    const event = service.emit({
      event: 'USER_REGISTERED',
      level: 'info',
      message: 'User created',
      userId: 'usr_123',
      userEmailMasked: 'john.doe@example.com',
    });

    expect(event.userId).toBe('usr_123');
    expect(event.userEmailMasked).toBe('jo***@ex***.com');
  });

  it('fills actor identity from request context when emit input has no identity', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        OperationalEventsService,
        {
          provide: TelegramService,
          useValue: telegramServiceMock,
        },
      ],
    }).compile();

    const service = moduleRef.get(OperationalEventsService);
    const event = RequestContext.run('req-ctx-1', () => {
      RequestContext.setActor({
        userId: 'usr_ctx',
        userEmail: 'context.user@sample.com',
      });
      return service.emit({
        event: 'HTTP_4XX',
        level: 'warn',
        message: 'Request failed',
      });
    });

    expect(event.userId).toBe('usr_ctx');
    expect(event.userEmailMasked).toBe('co***@sa***.com');
  });

  it('does not include identity when there is no explicit or contextual actor', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        OperationalEventsService,
        {
          provide: TelegramService,
          useValue: telegramServiceMock,
        },
      ],
    }).compile();

    const service = moduleRef.get(OperationalEventsService);
    const event = service.emit({
      event: 'GENERIC_EVENT',
      level: 'info',
      message: 'No actor',
    });

    expect(event.userId).toBeUndefined();
    expect(event.userEmailMasked).toBeUndefined();
  });

  it('does not send 404 events to telegram but keeps them in the buffer', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        OperationalEventsService,
        {
          provide: TelegramService,
          useValue: telegramServiceMock,
        },
      ],
    }).compile();

    const service = moduleRef.get(OperationalEventsService);

    // 404 should NOT be sent to Telegram
    service.emit({
      event: 'HTTP_4XX',
      level: 'warn',
      message: 'GET /unknown returned 404',
      statusCode: 404,
      requestId: 'req-404',
    });

    expect(telegramServiceMock.sendOperationalEvent).not.toHaveBeenCalled();

    // But it should still be stored in the buffer
    const recent = service.getRecent(1);
    expect(recent).toHaveLength(1);
    expect(recent[0]).toMatchObject({
      event: 'HTTP_4XX',
      statusCode: 404,
    });

    // A 403 with the same level should still be sent
    service.emit({
      event: 'HTTP_4XX',
      level: 'warn',
      message: 'GET /admin returned 403',
      statusCode: 403,
      requestId: 'req-403',
    });

    expect(telegramServiceMock.sendOperationalEvent).toHaveBeenCalledTimes(1);
  });
});
