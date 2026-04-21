import { NextRequest, NextResponse } from 'next/server';
import {
  BFF_AUTH_COOKIE,
  filterResponseHeaders,
  getBackendBaseUrl,
  pickForwardHeaders,
  readRequestBody,
} from '@/lib/server/bff';

export const runtime = 'nodejs';

function setSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set(BFF_AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

async function forward(request: NextRequest, path: string[]): Promise<Response> {
  const backendPath = `/${path.join('/')}`;
  const url = new URL(`${getBackendBaseUrl()}${backendPath}`);
  request.nextUrl.searchParams.forEach((value, key) => {
    url.searchParams.append(key, value);
  });

  const response = await fetch(url.toString(), {
    method: request.method,
    headers: pickForwardHeaders(request),
    body: await readRequestBody(request),
    redirect: 'manual',
  });

  return new NextResponse(response.body, {
    status: response.status,
    headers: filterResponseHeaders(response),
  });
}

async function handleLogin(request: NextRequest): Promise<Response> {
  const payload = await request.json();

  const upstream = await fetch(`${getBackendBaseUrl()}/auth/login`, {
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
    data = {};
  }

  const response = NextResponse.json(data, { status: upstream.status });

  if (upstream.ok && typeof data.access_token === 'string') {
    setSessionCookie(response, data.access_token);
  }

  return response;
}

async function handleSession(request: NextRequest): Promise<Response> {
  const payload = (await request.json()) as { token?: string };
  if (!payload.token) {
    return NextResponse.json({ message: 'token is required' }, { status: 400 });
  }

  const response = NextResponse.json({ ok: true }, { status: 201 });
  setSessionCookie(response, payload.token);
  return response;
}

async function handleLogout(request: NextRequest): Promise<Response> {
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
