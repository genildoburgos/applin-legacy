import { NextRequest, NextResponse } from 'next/server';
import {
  BFF_AUTH_COOKIE,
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

function setSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set(BFF_AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

async function fetchSessionSnapshot(token: string): Promise<{
  user: Record<string, unknown>;
  credits: number;
  accountPlan: string;
} | null> {
  try {
    const headers = {
      authorization: `Bearer ${token}`,
      accept: 'application/json',
    };

    const [meRes, creditsRes] = await Promise.all([
      fetch(`${getBackendBaseUrl()}/auth/me`, { headers }),
      fetch(`${getBackendBaseUrl()}/users/me/credits`, { headers }),
    ]);

    if (!meRes.ok || !creditsRes.ok) {
      return null;
    }

    const user = (await meRes.json()) as Record<string, unknown>;
    const creditsData = (await creditsRes.json()) as {
      credits?: number;
      accountPlan?: string;
    };

    return {
      user,
      credits: typeof creditsData.credits === 'number' ? creditsData.credits : 0,
      accountPlan:
        creditsData.accountPlan === 'CLASSIC' || creditsData.accountPlan === 'ELITE'
          ? creditsData.accountPlan
          : 'FREE',
    };
  } catch {
    return null;
  }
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

async function handleLogin(request: NextRequest): Promise<Response> {
  try {
    const payload = await request.json();
    const baseUrl = getBackendBaseUrl();

    const upstream = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(payload),
      redirect: 'manual',
    });

    const text = await upstream.text();
    let data: Record<string, unknown> = {};
    try {
      data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
    } catch {
      data = { _raw: text };
    }

    if (upstream.ok && typeof data.access_token === 'string') {
      const session = await fetchSessionSnapshot(data.access_token);
      if (session) {
        data = {
          ...data,
          user: session.user,
          credits: session.credits,
          accountPlan: session.accountPlan,
        };
      }

      const enrichedResponse = NextResponse.json(data, { status: upstream.status });
      setSessionCookie(enrichedResponse, String(data.access_token));
      return enrichedResponse;
    }

    return NextResponse.json(data, { status: upstream.status });
  } catch (error: unknown) {
    console.error(`[BFF] Login failed:`, getErrorMessage(error));
    return NextResponse.json(
      { message: 'Falha na comunicação com o serviço de autenticação', error: getErrorMessage(error) },
      { status: 502 }
    );
  }
}

async function handleSession(request: NextRequest): Promise<Response> {
  try {
    const payload = (await request.json()) as { token?: string };
    if (!payload.token) {
      return NextResponse.json({ message: 'token is required' }, { status: 400 });
    }

    const session = await fetchSessionSnapshot(payload.token);
    const response = NextResponse.json(
      session ?? { user: null, credits: 0, accountPlan: 'FREE' },
      { status: 201 },
    );
    setSessionCookie(response, payload.token);
    return response;
  } catch (error: unknown) {
    return NextResponse.json({ message: 'Falha ao restaurar sessão', error: getErrorMessage(error) }, { status: 502 });
  }
}

async function handleLogout(request: NextRequest): Promise<Response> {
  try {
    const upstream = await fetch(`${getBackendBaseUrl()}/auth/logout`, {
      method: 'POST',
      headers: pickForwardHeaders(request),
      redirect: 'manual',
    });

    const status = upstream.status >= 400 ? 204 : upstream.status || 204;
    const response = new NextResponse(null, { status });
    response.cookies.set(BFF_AUTH_COOKIE, '', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 0,
    });
    return response;
  } catch {
    const response = new NextResponse(null, { status: 204 });
    response.cookies.set(BFF_AUTH_COOKIE, '', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 0,
    });
    return response;
  }
}

async function handler(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const normalized = path.join('/');

  if (request.method === 'POST' && normalized === 'auth/login') {
    return handleLogin(request);
  }

  if (request.method === 'POST' && normalized === 'auth/session') {
    return handleSession(request);
  }

  if (request.method === 'POST' && normalized === 'auth/logout') {
    return handleLogout(request);
  }

  return forward(request, path);
}

export { handler as GET, handler as POST, handler as PATCH, handler as DELETE, handler as PUT };

