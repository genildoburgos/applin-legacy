import { Test } from '@nestjs/testing';
import { TelegramService } from '../../../infrastructure/telegram/telegram.service';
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
});
