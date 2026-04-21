import { api } from '../lib/api';
import {
  ForgotPasswordDto,
  LoginDto,
  PublicUser,
  ResetPasswordDto,
  TokenResponse,
  MessageResponse,
} from '../types';

export const authService = {
  login: async (dto: LoginDto): Promise<TokenResponse> => {
    const { data } = await api.post<TokenResponse>('/auth/login', dto);
    return data;
  },

  establishSession: async (token: string): Promise<void> => {
    await api.post('/auth/session', { token });
  },

  forgotPassword: async (dto: ForgotPasswordDto): Promise<MessageResponse> => {
    const { data } = await api.post<MessageResponse>('/auth/forgot-password', dto);
    return data;
  },

  resetPassword: async (dto: ResetPasswordDto): Promise<MessageResponse> => {
    const { data } = await api.post<MessageResponse>('/auth/reset-password', dto);
    return data;
  },

  fetchMe: async (): Promise<PublicUser> => {
    const { data } = await api.get<PublicUser>('/auth/me');
    return data;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },
};
