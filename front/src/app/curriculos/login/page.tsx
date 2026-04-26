import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function LoginPage() {
  const googleLoginUrl = '/api/auth/google';

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/20 px-4">
      <div className="w-full max-w-md space-y-6 rounded-xl border border-border bg-card p-8 text-center shadow-sm">
        <h1 className="text-2xl font-semibold text-foreground">Entrar na Applin</h1>
        <p className="text-sm text-muted-foreground">
          Entre para continuar sua adaptação, revisar o preview e gerenciar seus créditos.
        </p>
        <Button asChild variant="brand" className="h-11 w-full font-semibold">
          <a href={googleLoginUrl}>Continuar com Google</a>
        </Button>
        <p className="text-xs text-muted-foreground">
          Ainda não tem conta? <Link className="font-semibold text-foreground hover:text-brand" href="/curriculos/cadastro">Criar conta</Link>
        </p>
      </div>
    </div>
  );
}
