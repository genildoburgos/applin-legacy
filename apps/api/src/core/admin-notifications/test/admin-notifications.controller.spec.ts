import { GUARDS_METADATA } from '@nestjs/common/constants';
import { AdminAuthGuard } from '../../auth/guard/admin-auth.guard';
import { AdminNotificationsController } from '../admin-notifications.controller';
import { AdminNotificationsService } from '../admin-notifications.service';

describe('AdminNotificationsController', () => {
  const adminNotificationsServiceMock = {
    getTelegramStatus: jest.fn(),
    sendTelegramTest: jest.fn(),
    sendEmailTest: jest.fn(),
  };

  const controller = new AdminNotificationsController(
    adminNotificationsServiceMock as unknown as AdminNotificationsService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns telegram status for admin endpoint', () => {
    adminNotificationsServiceMock.getTelegramStatus.mockReturnValue({
      enabled: true,
      tokenConfigured: true,
      chatIdConfigured: true,
    });

    const result = controller.getTelegramStatus();

    expect(adminNotificationsServiceMock.getTelegramStatus).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      enabled: true,
      tokenConfigured: true,
      chatIdConfigured: true,
    });
  });

  it('sends telegram test message for admin endpoint', async () => {
    adminNotificationsServiceMock.sendTelegramTest.mockResolvedValue({
      sent: true,
      messageId: 10,
    });

    const result = await controller.sendTelegramTest();

    expect(adminNotificationsServiceMock.sendTelegramTest).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      sent: true,
      messageId: 10,
    });
  });

  it('sends email test message for admin endpoint', async () => {
    adminNotificationsServiceMock.sendEmailTest.mockResolvedValue({
      success: true,
      message: 'E-mail de teste enviado com sucesso para test@example.com',
    });

    const result = await controller.sendEmailTest({ email: 'test@example.com' });

    expect(adminNotificationsServiceMock.sendEmailTest).toHaveBeenCalledTimes(1);
    expect(adminNotificationsServiceMock.sendEmailTest).toHaveBeenCalledWith('test@example.com');
    expect(result).toEqual({
      success: true,
      message: 'E-mail de teste enviado com sucesso para test@example.com',
    });
  });

  it('applies admin auth guard in controller', () => {
    const guards = Reflect.getMetadata(GUARDS_METADATA, AdminNotificationsController);
    expect(guards).toEqual([AdminAuthGuard]);
  });
});
