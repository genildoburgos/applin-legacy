import axios from 'axios';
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

    const isExpectedClientRejection =
      typeof status === 'number' && [400, 401, 402, 403, 404, 409, 410, 422, 429].includes(status);

    if (isExpectedClientRejection) {
      logger.warn(`API request rejected: ${url}`, diagnostics);
    } else {
      logger.error(`API Error: ${url}`, diagnostics);
    }

    return Promise.reject(error);
  }
);
