import { GUARDS_METADATA } from '@nestjs/common/constants';
import { RolesGuard } from '../../auth/guard/roles.guard';
import { AuthGuard } from '../../auth/guard/auth.guard';
import { ROLES_KEY } from '../../auth/roles.decorator';
import { UserRole } from '../../users/entities/user-role.enum';
import { AdminOperationalEventsController } from '../admin-operational-events.controller';
import { AdminNotificationsService } from '../admin-notifications.service';

describe('AdminOperationalEventsController', () => {
  const adminNotificationsServiceMock = {
    getRecentOperationalEvents: jest.fn(),
  };

  const controller = new AdminOperationalEventsController(
    adminNotificationsServiceMock as unknown as AdminNotificationsService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns recent operational events for admin endpoint', () => {
    adminNotificationsServiceMock.getRecentOperationalEvents.mockReturnValue([
      {
        timestamp: '2026-05-15T10:00:00.000Z',
        event: 'HTTP_EXCEPTION',
        level: 'error',
        message: 'INTERNAL_ERROR: Internal server error',
        requestId: 'req-1',
        statusCode: 500,
      },
    ]);

    const result = controller.getRecentEvents();

    expect(
      adminNotificationsServiceMock.getRecentOperationalEvents,
    ).toHaveBeenCalledTimes(1);
    expect(result).toEqual([
      {
        timestamp: '2026-05-15T10:00:00.000Z',
        event: 'HTTP_EXCEPTION',
        level: 'error',
        message: 'INTERNAL_ERROR: Internal server error',
        requestId: 'req-1',
        statusCode: 500,
      },
    ]);
  });

  it('enforces admin role metadata in controller', () => {
    const roles = Reflect.getMetadata(ROLES_KEY, AdminOperationalEventsController);
    expect(roles).toEqual([UserRole.ADMIN]);
  });

  it('applies auth and role guards in controller', () => {
    const guards = Reflect.getMetadata(
      GUARDS_METADATA,
      AdminOperationalEventsController,
    );
    expect(guards).toEqual([AuthGuard, RolesGuard]);
  });
});
