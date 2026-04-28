'use client';

import { useState } from 'react';
import { authService } from '@/services/auth.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, AlertCircle, ArrowLeft, MailCheck } from 'lucide-react';
import Link from 'next/link';
import CurriculosHeader from '@/components/layout/CurriculosHeader';
import Footer from '@/components/layout/Footer';

export default function EsqueciSenhaPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await authService.forgotPassword({ email });
      setSuccess(true);
    } catch (err: unknown) {
      const errorResponse = err as { response?: { data?: { message?: string } } };
      setError(errorResponse.response?.data?.message || 'Erro ao processar solicitação. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <CurriculosHeader />
      
      <main className="flex-grow flex items-center justify-center px-4 py-12 md:py-24">
        <div className="w-full max-w-md space-y-8 rounded-2xl border border-border bg-card p-8 shadow-xl shadow-brand/5">
          <div className="text-center">
            <Link 
              href="/curriculos/login" 
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-brand transition-colors mb-6"
            >
              <ArrowLeft size={14} />
              Voltar para login
            </Link>
            
            <h1 className="text-2xl font-bold text-foreground">Recuperar senha</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Enviaremos as instruções de recuperação para o seu e-mail.
            </p>
          </div>

          {!success ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                    <span>Enviando...</span>
                  </div>
                ) : 'Enviar link de recuperação'}
              </Button>
            </form>
          ) : (
            <div className="space-y-6 text-center animate-in fade-in zoom-in-95 duration-300">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand/10 text-brand">
                <MailCheck size={32} />
              </div>
              <div className="space-y-2">
                <h2 className="text-lg font-bold text-foreground">E-mail enviado!</h2>
                <p className="text-sm text-muted-foreground">
                  Se o e-mail <strong>{email}</strong> estiver cadastrado, você receberá um link para redefinir sua senha em instantes.
                </p>
              </div>
              <Button asChild className="w-full h-11">
                <Link href="/curriculos/login">Voltar para o login</Link>
              </Button>
              <p className="text-xs text-muted-foreground">
                Não recebeu? Verifique sua caixa de spam ou <button onClick={() => setSuccess(false)} className="text-brand font-bold hover:underline">tente outro e-mail</button>.
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
