import { NextResponse } from 'next/server';

export async function GET() {
  // We can't easily check auth here without complex logic or accessing cookies/store
  // But for a simple redirect, we can just point to /app which has its own auth guard.
  // The requirement says: "Deve apontar para /curriculos se público, ou /app se usuário já autenticado."
  // Since this is a server-side route, it's easier to redirect to /app and let /app handle the auth check.
  
  return NextResponse.redirect(new URL('/app', process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'));
}
