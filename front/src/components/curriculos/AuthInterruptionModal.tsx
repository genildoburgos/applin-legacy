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
      <DialogContent className="max-w-md border-slate-200 bg-white text-slate-900">
        <DialogHeader>
          <DialogTitle className="text-lg text-slate-900">Continue para liberar seu resultado</DialogTitle>
          <DialogDescription className="text-slate-500">
            Você já concluiu a análise inicial. Entre para finalizar a geração.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <Button
            type="button"
            onClick={handleGoogleLogin}
            className="h-10 w-full bg-slate-900 font-semibold text-white hover:bg-slate-800"
          >
            Continuar com Google
          </Button>

          <div className="h-px w-full bg-slate-100" />

          <Input
            type="email"
            placeholder="E-mail"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-10 border-slate-200 bg-white text-slate-900"
          />
          <Input
            type="password"
            placeholder="Senha"
            value={senha}
            onChange={(event) => setSenha(event.target.value)}
            className="h-10 border-slate-200 bg-white text-slate-900"
          />
          <Button
            type="button"
            onClick={handleEmailLogin}
            disabled={isSubmitting}
            variant="outline"
            className="h-10 w-full border-slate-200 text-slate-900 hover:bg-slate-50"
          >
            {isSubmitting ? 'Entrando...' : 'Entrar com e-mail'}
          </Button>
          {error ? <p className="text-xs text-red-600">{error}</p> : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
