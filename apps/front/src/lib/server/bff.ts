import { NextRequest } from 'next/server';

const FALLBACK_NEXT_PUBLIC_API_URL = 'https://api.applin.com.br';
const FALLBACK_API_BASE_URL = 'https://api.applin.com.br';
const FALLBACK_AUTH_COOKIE_NAME = 'access_token';

export const BFF_AUTH_COOKIE = 'applin_bff_token';
export const BACKEND_AUTH_COOKIE = process.env.AUTH_COOKIE_NAME ?? FALLBACK_AUTH_COOKIE_NAME;

const HOP_BY_HOP_HEADERS = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'content-encoding',
  'content-length',
]);

export function getBackendBaseUrl(): string {
  const rawBaseUrl = process.env.EXT_PUBLIC_API_URL
    || process.env.API_BASE_URL
    || FALLBACK_API_BASE_URL
    || FALLBACK_NEXT_PUBLIC_API_URL;

  // Normalize to prevent duplicated slashes when concatenating endpoint paths.
  return rawBaseUrl.replace(/\/+$/, '');
}

export function pickForwardHeaders(request: NextRequest): Headers {
  const headers = new Headers();
  const contentType = request.headers.get('content-type') || '';
  const incomingAuthorization = request.headers.get('authorization');
  
  // Headers que queremos copiar da requisição original
  const incoming = [
    'accept',
    'x-request-id',
    'x-resume-edit-token',
    'x-resume-extraction-token',
  ];
  
  // Só copiamos o content-type se NÃO for multipart.
  // Em multipart, o fetch reconstruirá o header com o boundary correto.
  if (contentType && !contentType.includes('multipart/form-data')) {
    incoming.push('content-type');
  }

  for (const name of incoming) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  if (incomingAuthorization) {
    headers.set('authorization', incomingAuthorization);
  } else {
    const backendCookie = request.cookies.get(BACKEND_AUTH_COOKIE)?.value;
    const bffCookie = request.cookies.get(BFF_AUTH_COOKIE)?.value;
    const bearer = bffCookie || backendCookie;
    if (bearer) {
      headers.set('authorization', `Bearer ${bearer}`);
    }
  }

  const rawCookie = request.headers.get('cookie');
  if (rawCookie) {
    headers.set('cookie', rawCookie);
  }

  return headers;
}

export function filterResponseHeaders(upstream: Response): Headers {
  const headers = new Headers();
  upstream.headers.forEach((value, key) => {
    if (!HOP_BY_HOP_HEADERS.has(key.toLowerCase())) {
      headers.set(key, value);
    }
  });
  return headers;
}

export async function readRequestBody(request: NextRequest): Promise<BodyInit | undefined> {
  if (request.method === 'GET' || request.method === 'HEAD') {
    return undefined;
  }

  const contentType = request.headers.get('content-type') || '';
  if (!contentType) return undefined;

  if (contentType.includes('application/json')) {
    return JSON.stringify(await request.json());
  }

  if (contentType.includes('multipart/form-data')) {
    return await request.formData();
  }

  return await request.text();
}
