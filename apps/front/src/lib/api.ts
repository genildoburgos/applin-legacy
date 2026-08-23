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

function extractRequestIdFromHeaders(headers: unknown): string | undefined {
  if (!headers || typeof headers !== 'object') return undefined;

  const source = headers as {
    get?: (name: string) => unknown;
    [key: string]: unknown;
  };

  const fromGetter =
    typeof source.get === 'function'
      ? source.get('x-request-id') ?? source.get('X-Request-Id')
      : undefined;

  if (typeof fromGetter === 'string' && fromGetter.trim().length > 0) {
    return fromGetter;
  }

  const fromRecord =
    source['x-request-id'] ??
    source['X-Request-Id'] ??
    source['x-requestid'];

  if (typeof fromRecord === 'string' && fromRecord.trim().length > 0) {
    return fromRecord;
  }

  if (Array.isArray(fromRecord) && typeof fromRecord[0] === 'string') {
    return fromRecord[0];
  }

  return undefined;
}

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
    const errorCode = error?.response?.data?.errorCode;
    const requestId =
      error?.response?.data?.requestId ||
      extractRequestIdFromHeaders(error?.response?.headers);
    const isCanceledRequest =
      error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError';

    if (isCanceledRequest) {
      logger.warn(`Canceled request: ${url}`);
      return Promise.reject(error);
    }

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
      requestId,
      ...(typeof errorCode === 'string' ? { errorCode } : {}),
      ...(hasStructuredData ? { data: responseData } : {}),
    };

    const isAuthLoginEndpoint = typeof url === 'string' && url.includes('/auth/login');
    const isExpectedAuthRejection =
      isAuthLoginEndpoint && (status === 400 || status === 401 || status === 403);

    const isExpectedClientRejection =
      typeof status === 'number' && [400, 401, 402, 403, 404, 409, 410, 422, 429].includes(status);

    if (isExpectedAuthRejection) {
      logger.warn(`Auth request rejected: ${url}`, diagnostics);
    } else if (isExpectedClientRejection) {
      logger.warn(`API request rejected: ${url}`, diagnostics);
    } else {
      logger.error(`API Error: ${url}`, diagnostics);
    }

    if (typeof window !== 'undefined' && error.response?.status === 401) {
      if (isAuthLoginEndpoint) {
        return Promise.reject(error);
      }

      // Evitar loop de deslogue se já estivermos na home, login ou páginas que
      // possuem seu próprio fluxo de sessão. A página /app consulta /me ao
      // carregar para descobrir se existe uma sessão; nesse primeiro acesso,
      // um 401 é esperado e deve apenas exibir o formulário de código OTP.
      const publicPaths = ['/', '/login', '/cadastro', '/esqueci-senha', '/resetar-senha', '/termos', '/privacidade', '/ajuda', '/canvas', '/servicos', '/pagamento/retorno'];
      const isPublicPage =
        publicPaths.includes(window.location.pathname) ||
        window.location.pathname.startsWith('/pedido') ||
        window.location.pathname.includes('/auth') ||
        window.location.pathname === '/app' ||
        window.location.pathname.startsWith('/app/');

      if (!isPublicPage) {
        useAuthStore.getState().clearSession();
        window.location.href = '/?error=session_expired';
      }
    }
    return Promise.reject(error);
  }
);
