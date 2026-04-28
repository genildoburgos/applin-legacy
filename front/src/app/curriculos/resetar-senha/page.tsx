'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { authService } from '@/services/auth.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, AlertCircle, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import CurriculosHeader from '@/components/layout/CurriculosHeader';
import Footer from '@/components/layout/Footer';

function ResetarSenhaContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');
  
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError('Token de recuperação ausente ou inválido.');
      return;
    }
    if (novaSenha !== confirmarSenha) {
      setError('As senhas não coincidem.');
      return;
    }
    if (novaSenha.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      await authService.resetPassword({ token, novaSenha });
      setSuccess(true);
      setTimeout(() => {
        router.push('/curriculos/login');
      }, 3000);
    } catch (err: unknown) {
      const errorResponse = err as { response?: { data?: { message?: string } } };
      setError(errorResponse.response?.data?.message || 'Erro ao redefinir senha. O link pode ter expirado.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!token && !success) {
    return (
      <div className="text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle size={24} />
        </div>
        <h2 className="text-xl font-bold text-foreground">Link inválido</h2>
        <p className="text-sm text-muted-foreground">
          Este link de recuperação parece ser inválido ou expirou.
        </p>
        <Button asChild variant="outline">
          <Link href="/curriculos/esqueci-senha">Solicitar novo link</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md space-y-8 rounded-2xl border border-border bg-card p-8 shadow-xl shadow-brand/5">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 text-brand">
          <ShieldCheck size={24} />
        </div>
        <h1 className="text-2xl font-bold text-foreground">Nova senha</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Crie uma nova senha segura para sua conta.
        </p>
      </div>

      {!success ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="novaSenha" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Nova Senha</Label>
              <div className="relative">
                <Input
                  id="novaSenha"
                  type={showPassword ? "text" : "password"}
                  placeholder="No mínimo 6 caracteres"
                  required
                  value={novaSenha}
                  onChange={(e) => {
                    setNovaSenha(e.target.value);
                    if (error) setError(null);
                  }}
                  className="h-11 pr-10 border-border/60 bg-muted/5 focus:border-brand/40 focus:ring-brand/5"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmarSenha" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Confirmar Nova Senha</Label>
              <Input
                id="confirmarSenha"
                type={showPassword ? "text" : "password"}
                placeholder="Repita a nova senha"
                required
                value={confirmarSenha}
                onChange={(e) => {
                  setConfirmarSenha(e.target.value);
                  if (error) setError(null);
                }}
                className="h-11 border-border/60 bg-muted/5 focus:border-brand/40 focus:ring-brand/5"
              />
            </div>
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
                <span>Atualizando...</span>
              </div>
            ) : 'Redefinir senha'}
          </Button>
        </form>
      ) : (
        <div className="space-y-6 text-center animate-in fade-in zoom-in-95 duration-300">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10 text-green-600">
            <ShieldCheck size={32} />
          </div>
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-foreground">Senha alterada!</h2>
            <p className="text-sm text-muted-foreground">
              Sua senha foi redefinida com sucesso. Você será redirecionado para o login em instantes.
            </p>
          </div>
          <Button asChild className="w-full h-11">
            <Link href="/curriculos/login">Ir para o login agora</Link>
          </Button>
        </div>
      )}
    </div>
  );
}

export default function ResetarSenhaPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <CurriculosHeader />
      
      <main className="flex-grow flex items-center justify-center px-4 py-12 md:py-24">
        <Suspense fallback={
          <div className="flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-brand" />
          </div>
        }>
          <ResetarSenhaContent />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
