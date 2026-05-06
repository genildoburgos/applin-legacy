import { create } from 'zustand';
import { PublicUser, LoginDto, SessionEstablishedResponse, RegisterUserDto } from '../types';
import { authService } from '../services/auth.service';
import { usersService } from '../services/users.service';
import logger from '../lib/logger';

interface AuthState {
  user: PublicUser | null;
  credits: number;
  creditsExpiry: string | null;
  isPaidUser: boolean | null;
  isLoading: boolean;
  error: string | null;

  login: (dto: LoginDto) => Promise<void>;
  register: (dto: RegisterUserDto) => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  fetchCredits: () => Promise<void>;
  applySession: (session: SessionEstablishedResponse) => void;
  clearSession: () => void;
  clearError: () => void;
}

function readErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    const message = response?.data?.message;
    if (typeof message === 'string' && message.length > 0) return message;
  }
  return fallback;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  credits: 0,
  creditsExpiry: null,
  isPaidUser: null,
  isLoading: false,
  error: null,

  login: async (dto: LoginDto) => {
    logger.log('Iniciando login...', { email: dto.email });
    set({ isLoading: true, error: null });
    try {
      const session = await authService.login(dto);
      get().applySession(session);
    } catch (error: unknown) {
      set({ error: readErrorMessage(error, 'Erro ao realizar login') });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (dto: RegisterUserDto) => {
    logger.log('Iniciando cadastro...', { email: dto.email });
    set({ isLoading: true, error: null });
    try {
      await usersService.register(dto);
    } catch (error: unknown) {
      set({ error: readErrorMessage(error, 'Erro ao realizar cadastro') });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    logger.log('Iniciando logout...');
    try {
      await authService.logout();
    } catch (error) {
      logger.error('Erro no logout (backend)', error);
    } finally {
      get().clearSession();
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    }
  },

  fetchMe: async () => {
    set({ error: null });
    try {
      const user = await authService.fetchMe();
      set({ user });
    } catch (error: unknown) {
      logger.error('Failed to fetch user profile', error);
      throw error;
    }
  },

  fetchCredits: async () => {
    set({ error: null });
    try {
      const { credits, creditsExpiry, isPaidUser } = await usersService.getCredits();
      set({
        credits,
        creditsExpiry: creditsExpiry ?? null,
        isPaidUser: typeof isPaidUser === 'boolean' ? isPaidUser : null,
      });
    } catch (error: unknown) {
      logger.error('Failed to fetch user credits', error);
      throw error;
    }
  },

  applySession: (session: SessionEstablishedResponse) => {
    logger.log('Sessão aplicada', { userId: session.user?.id });
    set({
      user: session.user,
      credits: session.credits,
      creditsExpiry: session.creditsExpiry ?? null,
      isPaidUser: typeof session.isPaidUser === 'boolean' ? session.isPaidUser : null,
      error: null,
    });
  },

  clearSession: () => {
    logger.log('Sessão limpa');
    set({ user: null, credits: 0, creditsExpiry: null, isPaidUser: null, error: null });
  },
  
  clearError: () => set({ error: null }),
}));
