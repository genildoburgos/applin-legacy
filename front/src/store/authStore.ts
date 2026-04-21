import { create } from 'zustand';
import { PublicUser, LoginDto } from '../types';
import { authService } from '../services/auth.service';
import { usersService } from '../services/users.service';

interface AuthState {
  user: PublicUser | null;
  credits: number;
  accountPlan: 'FREE' | 'CLASSIC' | 'ELITE' | null;
  isLoading: boolean;
  error: string | null;

  login: (dto: LoginDto) => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  fetchCredits: () => Promise<void>;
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
  accountPlan: null,
  isLoading: false,
  error: null,

  login: async (dto: LoginDto) => {
    set({ isLoading: true, error: null });
    try {
      await authService.login(dto);
      await get().fetchMe();
      await get().fetchCredits();
    } catch (error: unknown) {
      set({ error: readErrorMessage(error, 'Erro ao realizar login') });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    try {
      await authService.logout();
    } catch {
      // Mesmo sem sessao valida no backend, queremos limpar estado local.
    } finally {
      set({ user: null, credits: 0, accountPlan: null, error: null });
    }
  },

  fetchMe: async () => {
    set({ error: null });
    try {
      const user = await authService.fetchMe();
      set({ user });
    } catch (error: unknown) {
      console.error('Failed to fetch user profile', error);
      throw error;
    }
  },

  fetchCredits: async () => {
    set({ error: null });
    try {
      const { credits, accountPlan } = await usersService.getCredits();
      set({ credits, accountPlan });
    } catch (error: unknown) {
      console.error('Failed to fetch user credits', error);
      throw error;
    }
  },

  clearSession: () => set({ user: null, credits: 0, accountPlan: null, error: null }),
  clearError: () => set({ error: null }),
}));
