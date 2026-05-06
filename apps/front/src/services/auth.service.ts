import { api } from '../lib/api';
import {
  ForgotPasswordDto,
  LoginDto,
  PublicUser,
  ResetPasswordDto,
  SessionEstablishedResponse,
  MessageResponse,
  ConfirmEmailDto,
  ResendConfirmationDto,
} from '../types';

export const authService = {
  login: async (dto: LoginDto): Promise<SessionEstablishedResponse> => {
    const { data } = await api.post<SessionEstablishedResponse>('/auth/login', dto);
    return data;
  },

  establishSession: async (token: string): Promise<SessionEstablishedResponse> => {
    const { data } = await api.post<SessionEstablishedResponse>('/auth/session', { token });
    return data;
  },

  forgotPassword: async (dto: ForgotPasswordDto): Promise<MessageResponse> => {
    const { data } = await api.post<MessageResponse>('/auth/forgot-password', dto);
    return data;
  },

  resetPassword: async (dto: ResetPasswordDto): Promise<MessageResponse> => {
    const { data } = await api.post<MessageResponse>('/auth/reset-password', dto);
    return data;
  },

  confirmEmail: async (dto: ConfirmEmailDto): Promise<MessageResponse> => {
    const { data } = await api.post<MessageResponse>('/auth/confirm-email', dto);
    return data;
  },

  resendConfirmation: async (dto: ResendConfirmationDto): Promise<MessageResponse> => {
    const { data } = await api.post<MessageResponse>('/auth/resend-confirmation', dto);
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
