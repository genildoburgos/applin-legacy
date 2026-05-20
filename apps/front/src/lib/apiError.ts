import axios from 'axios';

type RetryAction = 'generation' | 'export' | 'list' | 'none';

interface ApiErrorPayload {
  statusCode?: number;
  message?: string;
  errorCode?: string;
  requestId?: string;
}

export interface UiError {
  message: string;
  retryAction: RetryAction;
}

function withRequestId(message: string, requestId?: string): string {
  if (!requestId) return message;
  return `${message} (protocolo: ${requestId})`;
}

function extractRequestIdFromHeaders(headers: unknown): string {
  if (!headers || typeof headers !== 'object') return '';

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

  return '';
}

function fallbackByContext(context: 'generation' | 'export' | 'list'): UiError {
  if (context === 'generation') {
    return { message: 'Nao foi possivel gerar o curriculo. Tente novamente.', retryAction: 'generation' };
  }
  if (context === 'export') {
    return { message: 'Nao foi possivel exportar o PDF. Tente novamente.', retryAction: 'export' };
  }
  return { message: 'Nao foi possivel carregar seus curriculos. Tente novamente.', retryAction: 'list' };
}

export function mapApiErrorToUi(
  error: unknown,
  context: 'generation' | 'export' | 'list',
): UiError {
  const fallback = fallbackByContext(context);

  if (!axios.isAxiosError(error)) {
    return fallback;
  }

  const status = error.response?.status;
  const data = (error.response?.data ?? {}) as ApiErrorPayload;
  const message = typeof data.message === 'string' ? data.message : '';
  const errorCode = typeof data.errorCode === 'string' ? data.errorCode : '';
  const requestId =
    typeof data.requestId === 'string' && data.requestId.trim().length > 0
      ? data.requestId
      : extractRequestIdFromHeaders(error.response?.headers);

  if (status === 402 || errorCode === 'PAYMENT_REQUIRED') {
    return {
      message: withRequestId(
        'Voce precisa de creditos para concluir essa acao.',
        requestId,
      ),
      retryAction: 'none',
    };
  }

  if (status === 429 || errorCode === 'TOO_MANY_REQUESTS') {
    return {
      message: withRequestId(
        'Muitas tentativas em pouco tempo. Aguarde alguns segundos e tente novamente.',
        requestId,
      ),
      retryAction: context,
    };
  }

  if (status === 400 || errorCode === 'VALIDATION_ERROR') {
    if (context === 'generation') {
      return {
        message:
          message ||
          withRequestId(
            'Dados da vaga ou curriculo invalidos. Revise os campos e tente novamente.',
            requestId,
          ),
        retryAction: 'none',
      };
    }
    return {
      message: withRequestId(message || fallback.message, requestId),
      retryAction: 'none',
    };
  }

  if (status === 401 || status === 403 || errorCode === 'UNAUTHORIZED' || errorCode === 'FORBIDDEN') {
    return {
      message: withRequestId('Sua sessao expirou. Entre novamente para continuar.', requestId),
      retryAction: 'none',
    };
  }

  if (status === 503) {
    return {
      message: withRequestId(
        'Servico de IA temporariamente indisponivel. Tente novamente em instantes.',
        requestId,
      ),
      retryAction: context,
    };
  }

  if (status && status >= 500) {
    return {
      message: withRequestId('Instabilidade temporaria no servidor. Tente novamente em instantes.', requestId),
      retryAction: context,
    };
  }

  if (error.code === 'ECONNABORTED' || error.message?.toLowerCase().includes('network')) {
    return {
      message: 'Falha de conexao. Verifique sua internet e tente novamente.',
      retryAction: context,
    };
  }

  return {
    message: withRequestId(message || fallback.message, requestId),
    retryAction: context,
  };
}
