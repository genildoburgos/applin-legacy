'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/auth.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, AlertCircle, MailCheck } from 'lucide-react';
import CurriculosHeader from '@/components/layout/CurriculosHeader';
import Footer from '@/components/layout/Footer';

type SignupStep = 'FORM' | 'CONFIRM_EMAIL';

export default function CadastroPage() {
  const router = useRouter();
  const [step, setStep] = useState<SignupStep>('FORM');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [passwordConfirmationError, setPasswordConfirmationError] = useState<string | null>(null);
  const [confirmationCode, setConfirmationCode] = useState('');
  const [isConfirming, setIsConfirming] = useState(false);
  const [isResendingCode, setIsResendingCode] = useState(false);
  const [confirmationError, setConfirmationError] = useState<string | null>(null);
  const [confirmationSuccess, setConfirmationSuccess] = useState<string | null>(null);

  const { register, login, isLoading, error, clearError } = useAuthStore();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setConfirmationError(null);
    setConfirmationSuccess(null);
    setPasswordConfirmationError(null);

    if (senha !== confirmarSenha) {
      setPasswordConfirmationError('As senhas não coincidem.');
      return;
    }

    try {
      await register({ nome, email, senha });
      setStep('CONFIRM_EMAIL');
    } catch {
      // Erro é tratado pelo store
    }
  };

  const handleConfirmEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setConfirmationError(null);
    setConfirmationSuccess(null);
    setIsConfirming(true);

    try {
      await authService.confirmEmail({
        email,
        code: confirmationCode,
      });
      await login({ email, senha });
      setConfirmationSuccess('E-mail confirmado. Estamos entrando na sua conta...');
      router.push('/app');
    } catch (err: unknown) {
      setConfirmationSuccess(null);
      const message =
        typeof err === 'object' &&
        err !== null &&
        'response' in err &&
        typeof (
          err as {
            response?: {
              data?: {
                message?: string;
              };
            };
          }
        ).response?.data?.message === 'string'
          ? (
              err as {
                response?: {
                  data?: {
                    message?: string;
                  };
                };
              }
            ).response?.data?.message ?? 'Código inválido ou expirado.'
          : 'Código inválido ou expirado.';
      setConfirmationError(message);
    } finally {
      setIsConfirming(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/google';
  };

  const handleResendCode = async () => {
    setConfirmationError(null);
    setConfirmationSuccess(null);
    setIsResendingCode(true);

    try {
      const result = await authService.resendConfirmation({ email });
      setConfirmationSuccess(result.message);
    } catch (err: unknown) {
      const message =
        typeof err === 'object' &&
        err !== null &&
        'response' in err &&
        typeof (
          err as {
            response?: {
              data?: {
                message?: string;
              };
            };
          }
        ).response?.data?.message === 'string'
          ? (
              err as {
                response?: {
                  data?: {
                    message?: string;
                  };
                };
              }
            ).response?.data?.message ?? 'Não foi possível reenviar o código agora.'
          : 'Não foi possível reenviar o código agora.';
      setConfirmationError(message);
    } finally {
      setIsResendingCode(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <CurriculosHeader />

      <main className="flex flex-grow items-center justify-center px-4 py-12 md:py-24">
        <div className="mx-auto w-full max-w-xl space-y-8 rounded-2xl border border-border bg-card p-8 shadow-xl shadow-brand/5 md:p-10">
          {step === 'FORM' ? (
            <>
              <div className="text-center">
                <h1 className="text-3xl font-bold text-foreground">Criar sua conta</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  Crie sua conta e ative 1 credito gratuito para gerar seu primeiro curriculo otimizado (valido por 7 dias).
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
                        if (passwordConfirmationError) setPasswordConfirmationError(null);
                        if (error) clearError();
                      }}
                      className="h-11 border-border/60 bg-muted/5 focus:border-brand/40 focus:ring-brand/5"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmarSenha" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Confirmar Senha
                    </Label>
                    <Input
                      id="confirmarSenha"
                      type="password"
                      placeholder="Digite a senha novamente"
                      required
                      value={confirmarSenha}
                      onChange={(e) => {
                        setConfirmarSenha(e.target.value);
                        if (passwordConfirmationError) setPasswordConfirmationError(null);
                        if (error) clearError();
                      }}
                      className="h-11 border-border/60 bg-muted/5 focus:border-brand/40 focus:ring-brand/5"
                    />
                  </div>

                  {passwordConfirmationError && (
                    <div className="animate-in fade-in slide-in-from-top-1 flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-xs font-bold text-destructive">
                      <AlertCircle size={14} />
                      <span>{passwordConfirmationError}</span>
                    </div>
                  )}

                  {error && (
                    <div className="animate-in fade-in slide-in-from-top-1 flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-xs font-bold text-destructive">
                      <AlertCircle size={14} />
                      <span>{error}</span>
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={isLoading || senha.length === 0 || confirmarSenha.length === 0 || senha !== confirmarSenha}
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
            </>
          ) : (
            <div className="space-y-6">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 text-brand">
                  <MailCheck size={24} />
                </div>
                <h1 className="text-3xl font-bold text-foreground">Confirme seu e-mail</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  Enviamos um código de 6 dígitos para <strong>{email}</strong>.
                </p>
              </div>

              <form onSubmit={handleConfirmEmail} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="confirmationCode" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Código de confirmação
                  </Label>
                  <Input
                    id="confirmationCode"
                    type="text"
                    inputMode="numeric"
                    pattern="\d{6}"
                    maxLength={6}
                    placeholder="123456"
                    required
                    value={confirmationCode}
                    onChange={(e) => {
                      const onlyDigits = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setConfirmationCode(onlyDigits);
                      if (confirmationError) setConfirmationError(null);
                    }}
                    className="h-12 border-border/60 bg-muted/5 text-center text-2xl tracking-[0.35em] focus:border-brand/40 focus:ring-brand/5"
                  />
                </div>

                {confirmationError && (
                  <div className="animate-in fade-in slide-in-from-top-1 flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-xs font-bold text-destructive">
                    <AlertCircle size={14} />
                    <span>{confirmationError}</span>
                  </div>
                )}

                {confirmationSuccess && (
                  <div className="animate-in fade-in slide-in-from-top-1 rounded-lg bg-brand/10 p-3 text-xs font-bold text-brand">
                    {confirmationSuccess}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isConfirming || confirmationCode.length !== 6}
                  className="h-12 w-full rounded-lg text-sm font-bold transition-all"
                  variant="brand"
                >
                  {isConfirming ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Confirmando...</span>
                    </div>
                  ) : (
                    'Confirmar e entrar'
                  )}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleResendCode}
                  disabled={isResendingCode}
                  className="h-11 w-full"
                >
                  {isResendingCode ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Reenviando...</span>
                    </div>
                  ) : (
                    'Reenviar código'
                  )}
                </Button>
              </form>
            </div>
          )}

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

