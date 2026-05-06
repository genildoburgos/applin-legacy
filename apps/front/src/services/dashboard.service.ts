import { api } from '../lib/api';
import { DashboardResponse } from '../types';

export const dashboardService = {
  getDashboard: async (): Promise<DashboardResponse> => {
    const { data } = await api.get<DashboardResponse>('/dashboard');
    return data;
  }
};
