import { api } from '@/lib/api';

export interface AppAccount {
  id: string;
  email?: string;
  status: 'ACTIVE' | 'DELETED';
  createdAt?: number;
}

export interface AppKitSummary {
  kitId: string;
  planId: string;
  status: string;
  jobDescription?: string | null;
  createdAt: number;
}

export const appAuthService = {
  requestCode: async (email: string) => {
    const { data } = await api.post<{ challengeId: string; expiresInSeconds: number }>('/app/auth/request', { email });
    return data;
  },
  verifyCode: async (challengeId: string, code: string) => {
    const { data } = await api.post<{ account: AppAccount; expiresInSeconds: number }>('/app/auth/verify', { challengeId, code });
    return data;
  },
  me: async () => {
    const { data } = await api.get<{ account: AppAccount }>('/app/auth/me');
    return data.account;
  },
  logout: async () => { await api.post('/app/auth/logout'); },
  deleteAccount: async () => { await api.delete('/app/auth/account'); },
  history: async () => {
    const { data } = await api.get<AppKitSummary[]>('/kits/history');
    return data;
  },
  recoverGuest: async (email: string) => {
    const { data } = await api.get<{ kits: AppKitSummary[] }>('/app/auth/guest/recover', { params: { email } });
    return data.kits;
  },
};
