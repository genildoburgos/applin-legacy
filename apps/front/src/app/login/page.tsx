'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Check, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import CurriculosHeader from '@/components/layout/CurriculosHeader';
import Footer from '@/components/layout/Footer';

export default function HomeLoginPage() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const { login, isLoading, error, clearError } = useAuthStore();
  const router = useRouter();

  const handleEmailLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const submittedEmail = String(formData.get('email') ?? '').trim();
    const submittedSenha = String(formData.get('password') ?? '');

    setEmail(submittedEmail);
    setSenha(submittedSenha);
    if (error) clearError();

    try {
      await login({ email: submittedEmail, senha: submittedSenha });
      router.push('/app');
    } catch {
      // Erro é tratado pelo store
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/google';
  };

  return (
    <div className="flex min-h-screen flex-col bg-background pt-20">
      <CurriculosHeader />

      <main className="flex grow items-start justify-center px-4 py-8 md:items-center md:py-24">
        <div className="grid w-full max-w-5xl items-center gap-12 md:grid-cols-2">
          <div className="hidden space-y-8 md:block">
            <div>
              <h1 className="mb-6 text-4xl font-bold tracking-tight text-foreground">
                Comece sua jornada para o <span className="text-brand">sucesso</span>
              </h1>
              <p className="text-lg text-muted-foreground">
                Junte-se a milhares de candidatos que já otimizaram seus currículos com a Applin.
              </p>
            </div>

            <ul className="space-y-4">
              {[
                'Adapte seu currículo para vagas específicas',
                'Use IA para destacar suas melhores qualidades',
                'Preview fiel ao PDF em tempo real',
                'Exportação em alta qualidade para ATS',
              ].map((benefit) => (
                <li key={benefit} className="flex items-center text-muted-foreground">
                  <div className="mr-3 flex h-6 w-6 items-center justify-center rounded-full bg-brand/10">
                    <Check className="h-4 w-4 text-brand" strokeWidth={3} />
                  </div>
                  <span className="font-medium">{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mx-auto w-full max-w-md space-y-8 rounded-2xl border border-border/60 bg-card p-8 shadow-soft">
            <div className="text-center md:text-left">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 text-brand md:mx-0">
                <Sparkles size={24} />
              </div>
              <h2 className="text-2xl font-bold text-foreground">Acesse sua conta</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Entre para gerenciar seus currículos e créditos.
              </p>
            </div>

            <div className="space-y-6">
              <Button
                type="button"
                onClick={handleGoogleLogin}
                variant="brand"
                className="h-12 w-full truncate px-4 text-sm font-semibold shadow-soft"
              >
                Continuar com Google
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="w-full border-t border-border"></div>
                </div>
                <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-widest">
                  <span className="bg-card px-3 text-muted-foreground/60">Ou use seu e-mail</span>
                </div>
              </div>

              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs font-medium text-muted-foreground">
                    E-mail
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="seu@email.com"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) clearError();
                    }}
                    className="h-11 border-border/60 bg-muted/10"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="senha" className="text-xs font-medium text-muted-foreground">
                      Senha
                    </Label>
                    <Link href="/esqueci-senha" className="text-xs font-medium text-brand hover:underline">
                      Esqueceu a senha?
                    </Link>
                  </div>
                  <Input
                    id="senha"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    required
                    value={senha}
                    onChange={(e) => {
                      setSenha(e.target.value);
                      if (error) clearError();
                    }}
                    className="h-11 border-border/60 bg-muted/10"
                  />
                </div>

                {error && (
                  <div className="animate-in fade-in slide-in-from-top-1 flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-xs font-bold text-destructive">
                    <AlertCircle size={14} />
                    <span>{error}</span>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="h-12 w-full rounded-lg text-sm font-bold transition-all"
                  variant="default"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Entrando...</span>
                    </div>
                  ) : (
                    'Entrar na conta'
                  )}
                </Button>
              </form>

              <div className="text-center">
                <p className="text-sm text-muted-foreground">
                  Ainda não tem conta?{' '}
                  <Link href="/cadastro" className="font-bold text-foreground transition-colors hover:text-brand">
                    Criar currículo grátis
                  </Link>
                </p>
              </div>
            </div>

            <p className="text-center text-[10px] text-muted-foreground">
              Ao continuar, você concorda com nossos Termos de Uso.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
