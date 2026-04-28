// src/lib/logger.ts

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

const isDev = process.env.NODE_ENV === 'development';

/**
 * Verifica se o modo debug está ativo no localStorage.
 * Para ativar no console do navegador em produção:
 * localStorage.setItem('APP_DEBUG', 'true'); window.location.reload();
 */
const isDebugMode = () => {
  if (typeof window === 'undefined') return process.env.NEXT_PUBLIC_DEBUG_MODE === 'true';
  return (
    localStorage.getItem('APP_DEBUG') === 'true' ||
    process.env.NEXT_PUBLIC_DEBUG_MODE === 'true'
  );
};

const logger = {
  log: (message: string, data?: any) => {
    if (isDev || isDebugMode()) {
      console.log(`[LOG][${new Date().toISOString()}] ${message}`, data || '');
    }
  },

  error: (message: string, error?: any) => {
    // Erros sempre aparecem no console por padrão, mas você pode condicionar se preferir
    console.error(`[ERROR][${new Date().toISOString()}] ${message}`, error || '');
  },

  warn: (message: string, data?: any) => {
    if (isDev || isDebugMode()) {
      console.warn(`[WARN][${new Date().toISOString()}] ${message}`, data || '');
    }
  },

  // Monitor de requisições HTTP
  request: (method: string, url: string, data?: any) => {
    if (isDev || isDebugMode()) {
      console.groupCollapsed(`🚀 HTTP Request: ${method.toUpperCase()} ${url}`);
      if (data) console.log('Payload:', data);
      console.groupEnd();
    }
  },

  response: (url: string, response: any) => {
    if (isDev || isDebugMode()) {
      console.groupCollapsed(`✅ HTTP Response: ${url}`);
      console.log('Data:', response);
      console.groupEnd();
    }
  }
};

export default logger;
