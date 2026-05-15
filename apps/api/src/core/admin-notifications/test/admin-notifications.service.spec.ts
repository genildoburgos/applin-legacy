import { Test } from '@nestjs/testing';
import { TelegramService } from '../../../infrastructure/telegram/telegram.service';
import { AdminNotificationsService } from '../admin-notifications.service';

describe('AdminNotificationsService', () => {
  const telegramServiceMock = {
    getStatus: jest.fn(),
    sendTestMessage: jest.fn(),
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
});

