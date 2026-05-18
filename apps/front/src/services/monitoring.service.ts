import { api } from '../lib/api';
import type { MonitoringResponse } from '../types';

export const monitoringService = {
  getMetrics: async (): Promise<MonitoringResponse> => {
    const { data } = await api.get<MonitoringResponse>('/admin/monitoring');
    return data;
  },
};
