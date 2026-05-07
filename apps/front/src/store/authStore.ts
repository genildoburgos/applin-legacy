import { create } from 'zustand';
import { PublicUser, LoginDto, SessionEstablishedResponse, RegisterUserDto } from '../types';
import { authService } from '../services/auth.service';
import { usersService } from '../services/users.service';
import logger from '../lib/logger';

interface CheckoutReturnState {
  paymentStatus: string | null;
  requestId: string | null;
  path: string | null;
  detectedAt: string | null;
}

interface AuthState {
  user: PublicUser | null;
  credits: number;
  creditsExpiry: string | null;
  isPaidUser: boolean | null;
  checkoutReturn: CheckoutReturnState;
  isLoading: boolean;
  error: string | null;

  login: (dto: LoginDto) => Promise<void>;
  register: (dto: RegisterUserDto) => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  fetchCredits: () => Promise<void>;
  setCheckoutReturn: (payload: {
    paymentStatus: string | null;
    requestId?: string | null;
    path?: string | null;
  }) => void;
  clearCheckoutReturn: () => void;
  applySession: (session: SessionEstablishedResponse) => void;
  clearSession: () => void;
  clearError: () => void;
}

const EMPTY_CHECKOUT_RETURN: CheckoutReturnState = {
  paymentStatus: null,
  requestId: null,
  path: null,
  detectedAt: null,
};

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
  checkoutReturn: EMPTY_CHECKOUT_RETURN,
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

  setCheckoutReturn: ({ paymentStatus, requestId, path }) => {
    set({
      checkoutReturn: {
        paymentStatus,
        requestId: requestId ?? null,
        path: path ?? null,
        detectedAt: paymentStatus ? new Date().toISOString() : null,
      },
    });
  },

  clearCheckoutReturn: () => {
    set({ checkoutReturn: EMPTY_CHECKOUT_RETURN });
  },

  applySession: (session: SessionEstablishedResponse) => {
    logger.log('Sessao aplicada', { userId: session.user?.id });
    set({
      user: session.user,
      credits: session.credits,
      creditsExpiry: session.creditsExpiry ?? null,
      isPaidUser: typeof session.isPaidUser === 'boolean' ? session.isPaidUser : null,
      error: null,
    });
  },

  clearSession: () => {
    logger.log('Sessao limpa');
    set({
      user: null,
      credits: 0,
      creditsExpiry: null,
      isPaidUser: null,
      checkoutReturn: EMPTY_CHECKOUT_RETURN,
      error: null,
    });
  },

  clearError: () => set({ error: null }),
}));
