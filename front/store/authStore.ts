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
  
  login: (dto: LoginDto) => Promise<void>;
  logout: () => void;
  fetchMe: () => Promise<void>;
  fetchCredits: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      access_token: null,
      user: null,
      credits: 0,
      isLoading: false,

      login: async (dto: LoginDto) => {
        set({ isLoading: true });
        try {
          const { access_token } = await authService.login(dto);
          set({ access_token });
          await get().fetchMe();
          await get().fetchCredits();
        } finally {
          set({ isLoading: false });
        }
      },

      logout: () => {
        set({ access_token: null, user: null, credits: 0 });
      },

      fetchMe: async () => {
        if (!get().access_token) return;
        try {
          const user = await authService.fetchMe();
          set({ user });
        } catch (error) {
          console.error("Failed to fetch user profile", error);
        }
      },

      fetchCredits: async () => {
        if (!get().access_token) return;
        try {
          const { credits } = await usersService.getCredits();
          set({ credits });
        } catch (error) {
          console.error("Failed to fetch user credits", error);
        }
      }
    }),
    {
      name: 'auth-storage',
      // Somente persistir o token, para re-hidratação mais segura
      partialize: (state) => ({ access_token: state.access_token }),
    }
  )
);
