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
    const url = error?.config?.url || '';
    const status = error?.response?.status as number | undefined;
    const responseData = error?.response?.data;
    const hasStructuredData =
      typeof responseData === 'object' &&
      responseData !== null &&
      Object.keys(responseData).length > 0;

    const diagnostics = {
      status,
      code: error?.code,
      message: error?.message,
      ...(hasStructuredData ? { data: responseData } : {}),
    };

    const isAuthLoginEndpoint = typeof url === 'string' && url.includes('/auth/login');
    const isExpectedAuthRejection =
      isAuthLoginEndpoint && (status === 400 || status === 401 || status === 403);

    if (isExpectedAuthRejection) {
      logger.warn(`Auth request rejected: ${url}`, diagnostics);
    } else {
      logger.error(`API Error: ${url}`, diagnostics);
    }

    if (typeof window !== 'undefined' && error.response?.status === 401) {
      if (isAuthLoginEndpoint) {
        return Promise.reject(error);
      }

      // Evitar loop de deslogue se já estivermos na home ou login
      const publicPaths = ['/', '/login', '/cadastro', '/esqueci-senha', '/resetar-senha', '/termos', '/privacidade', '/ajuda'];
      const isPublicPage =
        publicPaths.includes(window.location.pathname) ||
        window.location.pathname.includes('/auth');

      if (!isPublicPage) {
        useAuthStore.getState().clearSession();
        window.location.href = '/?error=session_expired';
      }
    }
    return Promise.reject(error);
  }
);
