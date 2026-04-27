'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sparkles } from 'lucide-react';

interface AuthInterruptionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEmailLogin: (email: string, senha: string) => Promise<void>;
}

export default function AuthInterruptionModal({
  open,
  onOpenChange,
  onEmailLogin,
}: AuthInterruptionModalProps) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEmailLogin = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await onEmailLogin(email, senha);
      onOpenChange(false);
    } catch {
      setError('E-mail ou senha incorretos.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = () => {
    window.localStorage.setItem('applin_auth_return_to', '/curriculos');
    window.location.href = '/api/auth/google';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md overflow-hidden border-border bg-card p-0 shadow-2xl">
        <div className="bg-brand/10 p-6 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand/20 text-brand">
            <Sparkles size={24} />
          </div>
          <DialogTitle className="mb-2 text-xl font-bold text-foreground">Sua análise está pronta!</DialogTitle>
          <DialogDescription className="text-sm font-medium text-muted-foreground">
            Entre para visualizar seu currículo otimizado e fazer o download.
          </DialogDescription>
        </div>

        <div className="space-y-4 p-8">
          <Button
            type="button"
            onClick={handleGoogleLogin}
            variant="brand"
            className="h-12 w-full text-sm font-bold uppercase tracking-wider shadow-lg shadow-brand/20"
          >
            Continuar com Google
          </Button>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-border"></div>
            </div>
            <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-widest">
              <span className="bg-card px-3 text-muted-foreground/60">Ou use seu e-mail</span>
            </div>
          </div>

          <div className="space-y-3">
            <Input
              type="email"
              placeholder="Seu e-mail"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-11 border-border/60 bg-muted/5 focus:border-brand/40 focus:ring-brand/5"
            />
            <Input
              type="password"
              placeholder="Sua senha"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              className="h-11 border-border/60 bg-muted/5 focus:border-brand/40 focus:ring-brand/5"
            />
            
            {error ? (
              <p className="animate-shake text-center text-xs font-bold text-destructive">{error}</p>
            ) : null}

            <Button
              type="button"
              onClick={handleEmailLogin}
              disabled={isSubmitting}
              className="h-12 w-full rounded-lg text-sm font-bold text-foreground hover:bg-muted"
              variant="ghost"
            >
              {isSubmitting ? 'Acessando...' : 'Entrar na conta'}
            </Button>
          </div>
          
          <p className="text-center text-[10px] text-muted-foreground">
            Ao continuar, você concorda com nossos Termos de Uso.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
