import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAdminSettingsData } from './useAdminSettingsData';

const { getRecentOperationalEventsMock } = vi.hoisted(() => ({
  getRecentOperationalEventsMock: vi.fn(),
}));

vi.mock('@/services/users.service', () => ({
  usersService: {
    listUsers: vi.fn(),
  },
}));

vi.mock('@/services/app.service', () => ({
  appService: {
    getConfig: vi.fn(),
  },
}));

vi.mock('@/services/health.service', () => ({
  healthService: {
    getStatus: vi.fn(),
  },
}));

vi.mock('@/services/admin-notifications.service', () => ({
  adminNotificationsService: {
    getTelegramStatus: vi.fn(),
    sendTelegramTest: vi.fn(),
    getRecentOperationalEvents: getRecentOperationalEventsMock,
  },
}));

describe('useAdminSettingsData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads recent operational events on demand', async () => {
    getRecentOperationalEventsMock.mockResolvedValue([
      {
        timestamp: '2026-05-15T10:00:00.000Z',
        event: 'HTTP_4XX',
        level: 'warn',
        message: 'GET /admin returned 403',
        requestId: 'req-10',
        statusCode: 403,
      },
    ]);

    const { result } = renderHook(() => useAdminSettingsData());

    await act(async () => {
      await result.current.loadRecentOperationalEvents();
    });

    await waitFor(() => {
      expect(result.current.recentEventsState.loaded).toBe(true);
    });
    expect(getRecentOperationalEventsMock).toHaveBeenCalledTimes(1);
    expect(result.current.recentEventsState.data).toEqual([
      {
        timestamp: '2026-05-15T10:00:00.000Z',
        event: 'HTTP_4XX',
        level: 'warn',
        message: 'GET /admin returned 403',
        requestId: 'req-10',
        statusCode: 403,
      },
    ]);
  });
});
