import { api } from '../lib/api';
import { HealthResponse } from '../types';

export const healthService = {
  getStatus: async (): Promise<HealthResponse> => {
    const { data } = await api.get<HealthResponse>('/health');
    return data;
  },
};
