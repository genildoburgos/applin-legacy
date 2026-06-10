import { Test } from '@nestjs/testing';
import { TelegramService } from '../../../infrastructure/telegram/telegram.service';
import { OperationalEventsService } from '../../../common/operational-events/operational-events.service';
import { AdminNotificationsService } from '../admin-notifications.service';
import { MailService } from '../../../infrastructure/mail/mail.service';

describe('AdminNotificationsService', () => {
  const telegramServiceMock = {
    getStatus: jest.fn(),
    sendTestMessage: jest.fn(),
  };
  const operationalEventsServiceMock = {
    getRecent: jest.fn(),
  };
  const mailServiceMock = {
    sendEmail: jest.fn(),
  };

  let service: AdminNotificationsService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        AdminNotificationsService,
        {
          provide: TelegramService,
          useValue: telegramServiceMock,
        },
        {
          provide: OperationalEventsService,
          useValue: operationalEventsServiceMock,
        },
        {
          provide: MailService,
          useValue: mailServiceMock,
        },
      ],
    }).compile();

    service = moduleRef.get(AdminNotificationsService);
  });

  it('returns telegram status from telegram service', () => {
    telegramServiceMock.getStatus.mockReturnValue({
      enabled: true,
      tokenConfigured: true,
      chatIdConfigured: true,
    });

    const result = service.getTelegramStatus();

    expect(telegramServiceMock.getStatus).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      enabled: true,
      tokenConfigured: true,
      chatIdConfigured: true,
    });
  });

  it('sends telegram test using telegram service', async () => {
    telegramServiceMock.sendTestMessage.mockResolvedValue({
      sent: true,
      messageId: 101,
    });

    const result = await service.sendTelegramTest();

    expect(telegramServiceMock.sendTestMessage).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      sent: true,
      messageId: 101,
    });
  });

  it('returns recent operational events from operational events service', () => {
    operationalEventsServiceMock.getRecent.mockReturnValue([
      {
        timestamp: '2026-05-15T10:00:00.000Z',
        event: 'HTTP_5XX',
        level: 'error',
        message: 'GET /x returned 500',
      },
    ]);

    const result = service.getRecentOperationalEvents();

    expect(operationalEventsServiceMock.getRecent).toHaveBeenCalledTimes(1);
    expect(result).toEqual([
      {
        timestamp: '2026-05-15T10:00:00.000Z',
        event: 'HTTP_5XX',
        level: 'error',
        message: 'GET /x returned 500',
      },
    ]);
  });

  it('sends email test using mail service', async () => {
    mailServiceMock.sendEmail.mockResolvedValue(undefined);

    const result = await service.sendEmailTest('test@example.com');

    expect(mailServiceMock.sendEmail).toHaveBeenCalledTimes(1);
    expect(mailServiceMock.sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'test@example.com',
        type: 'admin_test',
      }),
    );
    expect(result).toEqual({
      success: true,
      message: 'E-mail de teste enviado com sucesso para test@example.com',
    });
  });
});

