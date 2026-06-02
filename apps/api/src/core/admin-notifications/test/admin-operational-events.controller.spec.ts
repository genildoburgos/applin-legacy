import { GUARDS_METADATA } from '@nestjs/common/constants';
import { AdminAuthGuard } from '../../auth/guard/admin-auth.guard';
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

  it('applies admin auth guard in controller', () => {
    const guards = Reflect.getMetadata(
      GUARDS_METADATA,
      AdminOperationalEventsController,
    );
    expect(guards).toEqual([AdminAuthGuard]);
  });
});
