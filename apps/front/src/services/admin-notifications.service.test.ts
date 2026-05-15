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
});

