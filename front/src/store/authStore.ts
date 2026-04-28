import { create } from 'zustand';
import { PublicUser, LoginDto, SessionEstablishedResponse, RegisterUserDto } from '../types';
import { authService } from '../services/auth.service';
import { usersService } from '../services/users.service';

interface AuthState {
  user: PublicUser | null;
  credits: number;
  accountPlan: 'FREE' | 'CLASSIC' | 'ELITE' | null;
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
  accountPlan: null,
  isLoading: false,
  error: null,

  login: async (dto: LoginDto) => {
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
    set({ isLoading: true, error: null });
    try {
      await usersService.register(dto);
      // Após registrar, fazemos login automático para obter a sessão
      const session = await authService.login({ email: dto.email, senha: dto.senha });
      get().applySession(session);
    } catch (error: unknown) {
      set({ error: readErrorMessage(error, 'Erro ao realizar cadastro') });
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

  applySession: (session: SessionEstablishedResponse) =>
    set({
      user: session.user,
      credits: session.credits,
      accountPlan: session.accountPlan,
      error: null,
    }),

  clearSession: () => set({ user: null, credits: 0, accountPlan: null, error: null }),
  clearError: () => set({ error: null }),
}));
