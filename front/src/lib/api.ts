import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const NODE_ENV = process.env.NODE_ENV ?? 'development';

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Accept': 'application/json',
  },
});

// Interceptor de requisição para garantir headers consistentes
api.interceptors.request.use((config) => {
  // Se houver necessidade de token manual no futuro, injetar aqui.
  // Por enquanto, confiamos no BFF + Cookies (withCredentials: true).
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Log detalhado para debug em desenvolvimento
    if (NODE_ENV === 'development') {
      console.error('[API Error]', {
        status: error.response?.status,
        data: error.response?.data,
        config: error.config?.url,
      });
    }

    if (typeof window !== 'undefined' && error.response?.status === 401) {
      // Evitar loop de deslogue se já estivermos na home ou login
      const isPublicPage = window.location.pathname === '/' || window.location.pathname.includes('/auth');
      if (!isPublicPage) {
        useAuthStore.getState().clearSession();
        window.location.href = '/?error=session_expired';
      }
    }
    return Promise.reject(error);
  }
);
