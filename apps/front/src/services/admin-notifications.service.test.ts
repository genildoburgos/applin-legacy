import { beforeEach, describe, expect, it, vi } from 'vitest';
import { adminNotificationsService } from './admin-notifications.service';
import { api } from '../lib/api';

vi.mock('../lib/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe('adminNotificationsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches telegram status from admin endpoint', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
      data: {
        enabled: true,
        tokenConfigured: true,
        chatIdConfigured: true,
      },
    });

    const result = await adminNotificationsService.getTelegramStatus();

    expect(api.get).toHaveBeenCalledWith('/admin/notifications/telegram/status');
    expect(result).toEqual({
      enabled: true,
      tokenConfigured: true,
      chatIdConfigured: true,
    });
  });

  it('sends telegram test message to admin endpoint', async () => {
    vi.mocked(api.post).mockResolvedValueOnce({
      data: {
        sent: true,
        messageId: 123,
      },
    });

    const result = await adminNotificationsService.sendTelegramTest();

    expect(api.post).toHaveBeenCalledWith('/admin/notifications/telegram/test');
    expect(result).toEqual({
      sent: true,
      messageId: 123,
    });
  });

  it('fetches recent operational events from admin endpoint', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
      data: [
        {
          timestamp: '2026-05-15T10:00:00.000Z',
          event: 'HTTP_EXCEPTION',
          level: 'error',
          message: 'INTERNAL_ERROR: Internal server error',
          requestId: 'req-1',
          statusCode: 500,
        },
      ],
    });

    const result = await adminNotificationsService.getRecentOperationalEvents();

    expect(api.get).toHaveBeenCalledWith('/admin/notifications/events/recent');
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
});

