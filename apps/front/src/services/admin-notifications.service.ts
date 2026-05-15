import { api } from '../lib/api';
import {
  RecentOperationalEvent,
  TelegramStatusResponse,
  TelegramTestResponse,
} from '../types';

export const adminNotificationsService = {
  getTelegramStatus: async (): Promise<TelegramStatusResponse> => {
    const { data } = await api.get<TelegramStatusResponse>(
      '/admin/notifications/telegram/status',
    );
    return data;
  },

  sendTelegramTest: async (): Promise<TelegramTestResponse> => {
    const { data } = await api.post<TelegramTestResponse>(
      '/admin/notifications/telegram/test',
    );
    return data;
  },

  getRecentOperationalEvents: async (): Promise<RecentOperationalEvent[]> => {
    const { data } = await api.get<RecentOperationalEvent[]>(
      '/admin/notifications/events/recent',
    );
    return data;
  },
};

