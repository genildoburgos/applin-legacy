'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, AlertCircle } from 'lucide-react';
import CurriculosHeader from '@/components/layout/CurriculosHeader';
import Footer from '@/components/layout/Footer';

export default function CadastroPage() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  const { register, isLoading, error, clearError } = useAuthStore();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register({ nome, email, senha });
      router.push('/app');
    } catch {
      // Erro é tratado pelo store
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/google';
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <CurriculosHeader />

      <main className="flex flex-grow items-center justify-center px-4 py-12 md:py-24">
        <div className="mx-auto w-full max-w-xl space-y-8 rounded-2xl border border-border bg-card p-8 shadow-xl shadow-brand/5 md:p-10">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-foreground">Criar sua conta</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Preencha os dados abaixo para começar.
            </p>
          </div>

          <div className="space-y-6">
            <Button
              type="button"
              onClick={handleGoogleLogin}
              variant="outline"
              className="flex h-12 w-full items-center justify-center gap-3 border-border font-semibold transition-all hover:bg-muted"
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

            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Nome Completo
                </Label>
                <Input
                  id="nome"
                  type="text"
                  placeholder="Seu nome"
                  required
                  value={nome}
                  onChange={(e) => {
                    setNome(e.target.value);
                    if (error) clearError();
                  }}
                  className="h-11 border-border/60 bg-muted/5 focus:border-brand/40 focus:ring-brand/5"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  E-mail
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) clearError();
                  }}
                  className="h-11 border-border/60 bg-muted/5 focus:border-brand/40 focus:ring-brand/5"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="senha" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Senha
                </Label>
                <Input
                  id="senha"
                  type="password"
                  placeholder="Crie uma senha forte"
                  required
                  value={senha}
                  onChange={(e) => {
                    setSenha(e.target.value);
                    if (error) clearError();
                  }}
                  className="h-11 border-border/60 bg-muted/5 focus:border-brand/40 focus:ring-brand/5"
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
                variant="brand"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Criando conta...</span>
                  </div>
                ) : (
                  'Criar minha conta'
                )}
              </Button>
            </form>

            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                Já possui uma conta?{' '}
                <Link href="/" className="font-bold text-foreground transition-colors hover:text-brand">
                  Fazer login
                </Link>
              </p>
            </div>
          </div>

          <p className="text-center text-[10px] text-muted-foreground">
            Ao continuar, você concorda com nossos{' '}
            <Link href="/termos" className="underline hover:text-brand">
              Termos de Uso
            </Link>{' '}
            e{' '}
            <Link href="/privacidade" className="underline hover:text-brand">
              Política de Privacidade
            </Link>
            .
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
