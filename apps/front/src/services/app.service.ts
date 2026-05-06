import { api } from '../lib/api';
import { AppConfigResponse } from '../types';

export const appService = {
  getConfig: async (): Promise<AppConfigResponse> => {
    const { data } = await api.get<AppConfigResponse>('/app/config');
    return data;
  },
};
