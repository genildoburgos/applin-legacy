import { NextRequest, NextResponse } from 'next/server';
import {
  filterResponseHeaders,
  getBackendBaseUrl,
  pickForwardHeaders,
  readRequestBody,
} from '@/lib/server/bff';

export const runtime = 'nodejs';

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

async function forward(request: NextRequest, path: string[]): Promise<Response> {
  const backendPath = `/${path.join('/')}`;
  const baseUrl = getBackendBaseUrl();
  const url = new URL(`${baseUrl}${backendPath}`);
  
  request.nextUrl.searchParams.forEach((value, key) => {
    url.searchParams.append(key, value);
  });

  const headers = pickForwardHeaders(request);
  const body = await readRequestBody(request);

  console.log(`[BFF] Forwarding to Backend: ${request.method} ${url.toString()}`);

  try {
    const response = await fetch(url.toString(), {
      method: request.method,
      headers,
      body,
      redirect: 'manual',
    });

    return new NextResponse(response.body, {
      status: response.status,
      headers: filterResponseHeaders(response),
    });
  } catch (error: unknown) {
    console.error(`[BFF] Fetch failed to ${url.toString()}:`, getErrorMessage(error));
    return NextResponse.json(
      { message: `Erro de conexão com o backend em ${baseUrl}`, error: getErrorMessage(error) },
      { status: 502 }
    );
  }
}

async function handler(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const normalized = path.join('/');

  // O pacote services não oferece autenticação de conta. Não encaminhe
  // chamadas legadas de login/sessão para a API.
  if (normalized === 'auth' || normalized.startsWith('auth/')) {
    return NextResponse.json({ message: 'Fluxo de autenticação desativado.' }, { status: 404 });
  }

  return forward(request, path);
}

export { handler as GET, handler as POST, handler as PATCH, handler as DELETE, handler as PUT };
