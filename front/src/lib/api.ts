import axios from 'axios';
import { useAuthStore } from '../store/authStore';
import logger from './logger';

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Accept': 'application/json',
  },
});

// Interceptor de requisição para garantir headers consistentes
api.interceptors.request.use((config) => {
  logger.request(config.method || 'GET', config.url || '', config.data);
  return config;
});

api.interceptors.response.use(
  (response) => {
    logger.response(response.config.url || '', response.data);
    return response;
  },
  (error) => {
    logger.error(`API Error: ${error.config?.url}`, {
      status: error.response?.status,
      data: error.response?.data,
    });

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
