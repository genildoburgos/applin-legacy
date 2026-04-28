'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Check, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import CurriculosHeader from '@/components/layout/CurriculosHeader';
import Footer from '@/components/layout/Footer';

function CadastroContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const plan = searchParams.get('plan');
  const template = searchParams.get('template');
  
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  
  const { register, isLoading, error, clearError } = useAuthStore();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register({ nome, email, senha });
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
        <div className="w-full max-w-5xl grid md:grid-cols-2 gap-12 items-center">
          
          {/* Left Side: Context & Benefits */}
          <div className="hidden md:block space-y-8">
            <div>
              <h1 className="text-4xl font-bold tracking-tight text-foreground mb-6">
                Comece sua jornada para o <span className="text-brand">sucesso</span>
              </h1>
              <p className="text-lg text-muted-foreground">
                Junte-se a milhares de candidatos que já otimizaram seus currículos com a Applin.
              </p>
            </div>
            
            {(template || plan) && (
              <div className="grid grid-cols-2 gap-4">
                {template && (
                  <div className="p-4 rounded-xl bg-brand/5 border border-brand/10">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-brand">Modelo</p>
                    <p className="text-sm font-bold text-foreground capitalize">
                      {template.replace(/-/g, ' ')}
                    </p>
                  </div>
                )}
                {plan && (
                  <div className="p-4 rounded-xl bg-brand/5 border border-brand/10">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-brand">Plano</p>
                    <p className="text-sm font-bold text-foreground capitalize">
                      {plan.replace(/-/g, ' ')}
                    </p>
                  </div>
                )}
              </div>
            )}

            <ul className="space-y-4">
              {[
                "Adapte seu currículo para vagas específicas",
                "Use IA para destacar suas melhores qualidades",
                "Preview fiel ao PDF em tempo real",
                "Exportação em alta qualidade para ATS"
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

          {/* Right Side: Auth Card */}
          <div className="w-full max-w-md mx-auto space-y-8 rounded-2xl border border-border bg-card p-8 shadow-xl shadow-brand/5">
            <div className="text-center md:text-left">
              <h2 className="text-2xl font-bold text-foreground">Criar sua conta</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Preencha os dados abaixo para começar.
              </p>
            </div>

            <div className="space-y-6">
              <Button
                type="button"
                onClick={handleGoogleLogin}
                variant="outline"
                className="h-12 w-full font-semibold border-border hover:bg-muted transition-all flex items-center justify-center gap-3"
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
                  <Label htmlFor="nome" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Nome Completo</Label>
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
                  <Label htmlFor="senha" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Senha</Label>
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
                  <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-xs font-bold text-destructive animate-in fade-in slide-in-from-top-1">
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
                  ) : 'Criar minha conta'}
                </Button>
              </form>

              <div className="text-center">
                <p className="text-sm text-muted-foreground">
                  Já possui uma conta?{" "}
                  <Link 
                    href="/curriculos/login" 
                    className="font-bold text-foreground hover:text-brand transition-colors"
                  >
                    Fazer login
                  </Link>
                </p>
              </div>
            </div>
            
            <p className="text-center text-[10px] text-muted-foreground">
              Ao continuar, você concorda com nossos <Link href="/termos" className="underline hover:text-brand">Termos de Uso</Link> e <Link href="/privacidade" className="underline hover:text-brand">Política de Privacidade</Link>.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function CadastroPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent" />
      </div>
    }>
      <CadastroContent />
    </Suspense>
  );
}
