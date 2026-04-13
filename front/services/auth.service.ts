import { api } from '../lib/api';
import { LoginDto, TokenResponse, PublicUser } from '../types';

export const authService = {
  login: async (dto: LoginDto): Promise<TokenResponse> => {
    const { data } = await api.post<TokenResponse>('/auth/login', dto);
    return data;
  },
  
  fetchMe: async (): Promise<PublicUser> => {
    const { data } = await api.get<PublicUser>('/auth/me');
    return data;
  }
};
