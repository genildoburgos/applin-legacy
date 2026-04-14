import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PublicUser, LoginDto } from '../types';
import { authService } from '../services/auth.service';
import { usersService } from '../services/users.service';

interface AuthState {
  access_token: string | null;
  user: PublicUser | null;
  credits: number;
  isLoading: boolean;
  error: string | null;
  
  setAccessToken: (token: string | null) => void;
  login: (dto: LoginDto) => Promise<void>;
  logout: () => void;
  fetchMe: () => Promise<void>;
  fetchCredits: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      access_token: null,
      user: null,
      credits: 0,
      isLoading: false,
      error: null,

      setAccessToken: (token: string | null) => {
        set({ access_token: token });
      },

      login: async (dto: LoginDto) => {
        set({ isLoading: true, error: null });
        try {
          const { access_token } = await authService.login(dto);
          set({ access_token });
          await get().fetchMe();
          await get().fetchCredits();
        } catch (error: any) {
          const msg = error.response?.data?.message || 'Erro ao realizar login';
          set({ error: msg, access_token: null });
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      logout: () => {
        set({ access_token: null, user: null, credits: 0, error: null });
      },

      fetchMe: async () => {
        if (!get().access_token) return;
        set({ error: null });
        try {
          const user = await authService.fetchMe();
          set({ user });
        } catch (error: any) {
          console.error("Failed to fetch user profile", error);
        }
      },

      fetchCredits: async () => {
        if (!get().access_token) return;
        set({ error: null });
        try {
          const { credits } = await usersService.getCredits();
          set({ credits });
        } catch (error: any) {
          console.error("Failed to fetch user credits", error);
        }
      },

      clearError: () => set({ error: null })
    }),
    {
      name: 'auth-storage',
      // Somente persistir o token, para re-hidratação mais segura
      partialize: (state) => ({ access_token: state.access_token }),
    }
  )
);
