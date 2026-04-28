'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sparkles, Loader2, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import CurriculosHeader from '@/components/layout/CurriculosHeader';
import Footer from '@/components/layout/Footer';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const { login, isLoading, error, clearError } = useAuthStore();
  const router = useRouter();

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login({ email, senha });
      router.push('/app');
    } catch (err) {
      // Erro é tratado pelo store
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/google';
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <CurriculosHeader />
      
      <main className="flex-grow flex items-center justify-center px-4 py-12 md:py-24">
        <div className="w-full max-w-md space-y-8 rounded-2xl border border-border bg-card p-8 shadow-xl shadow-brand/5">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 text-brand">
              <Sparkles size={24} />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Acesse sua conta</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Entre para gerenciar seus currículos e créditos.
            </p>
          </div>

          <div className="space-y-6">
            <Button
              type="button"
              onClick={handleGoogleLogin}
              variant="brand"
              className="h-12 w-full text-sm font-bold uppercase tracking-wider shadow-lg shadow-brand/20 transition-all hover:scale-[1.02]"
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
                <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">E-mail</Label>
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
                <div className="flex items-center justify-between">
                  <Label htmlFor="senha" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Senha</Label>
                  <Link 
                    href="/curriculos/esqueci-senha" 
                    className="text-xs font-medium text-brand hover:underline"
                  >
                    Esqueceu a senha?
                  </Link>
                </div>
                <Input
                  id="senha"
                  type="password"
                  placeholder="••••••••"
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
                <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-xs font-bold text-destructive animate-in fade-in slide-in-from-top-1">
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
                ) : 'Entrar na conta'}
              </Button>
            </form>

            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                Ainda não tem conta?{" "}
                <Link 
                  href="/curriculos/cadastro" 
                  className="font-bold text-foreground hover:text-brand transition-colors"
                >
                  Criar conta
                </Link>
              </p>
            </div>
          </div>
          
          <p className="text-center text-[10px] text-muted-foreground">
            Ao continuar, você concorda com nossos Termos de Uso.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
