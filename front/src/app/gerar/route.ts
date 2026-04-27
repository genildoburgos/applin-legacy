import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  
  // Se houver parâmetros que devem ser passados adiante (como state=GENERATING), 
  // agora eles devem ser tratados na página de landing /curriculos ou no fluxo de auth.
  // Conforme o plano, redirecionamos sempre para a landing canônica.
  
  return NextResponse.redirect(new URL('/curriculos', request.url));
}
