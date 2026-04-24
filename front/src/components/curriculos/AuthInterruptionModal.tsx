'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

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
      setError('Falha ao autenticar. Verifique suas credenciais.');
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
      <DialogContent className="max-w-md border-slate-800 bg-slate-950 text-slate-100">
        <DialogHeader>
          <DialogTitle className="text-lg text-white">Continue para liberar seu resultado</DialogTitle>
          <DialogDescription className="text-slate-400">
            Você já concluiu a análise inicial. Entre para finalizar a geração.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <Button
            type="button"
            onClick={handleGoogleLogin}
            className="h-10 w-full bg-amber-400 font-semibold text-black hover:bg-amber-300"
          >
            Continuar com Google
          </Button>

          <div className="h-px w-full bg-slate-800" />

          <Input
            type="email"
            placeholder="E-mail"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-10 border-slate-700 bg-slate-900 text-slate-100"
          />
          <Input
            type="password"
            placeholder="Senha"
            value={senha}
            onChange={(event) => setSenha(event.target.value)}
            className="h-10 border-slate-700 bg-slate-900 text-slate-100"
          />
          <Button
            type="button"
            onClick={handleEmailLogin}
            disabled={isSubmitting}
            className="h-10 w-full bg-slate-100 font-semibold text-slate-950 hover:bg-white"
          >
            {isSubmitting ? 'Entrando...' : 'Entrar com e-mail'}
          </Button>
          {error ? <p className="text-xs text-red-400">{error}</p> : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
