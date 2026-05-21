import { GUARDS_METADATA } from '@nestjs/common/constants';
import { RolesGuard } from '../../auth/guard/roles.guard';
import { AuthGuard } from '../../auth/guard/auth.guard';
import { ROLES_KEY } from '../../auth/roles.decorator';
import { UserRole } from '../../users/entities/user-role.enum';
import { AdminNotificationsController } from '../admin-notifications.controller';
import { AdminNotificationsService } from '../admin-notifications.service';

describe('AdminNotificationsController', () => {
  const adminNotificationsServiceMock = {
    getTelegramStatus: jest.fn(),
    sendTelegramTest: jest.fn(),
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

  it('enforces admin role metadata in controller', () => {
    const roles = Reflect.getMetadata(ROLES_KEY, AdminNotificationsController);
    expect(roles).toEqual([UserRole.ADMIN]);
  });

  it('applies auth and role guards in controller', () => {
    const guards = Reflect.getMetadata(GUARDS_METADATA, AdminNotificationsController);
    expect(guards).toEqual([AuthGuard, RolesGuard]);
  });
});
