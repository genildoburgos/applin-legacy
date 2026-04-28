'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { usersService } from '@/services/users.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, CheckCircle2, Loader2, Lock, User, Wallet } from 'lucide-react';

export function SettingsState() {
  const user = useAuthStore((s) => s.user);
  const credits = useAuthStore((s) => s.credits);
  const accountPlan = useAuthStore((s) => s.accountPlan);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  
  // Profile State
  const [name, setName] = useState(user?.nome || '');
  const [email, setEmail] = useState(user?.email || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  
  // Password State
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  // Feedback State
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    setSuccessMessage(null);
    setErrorMessage(null);
    try {
      await usersService.updateMe({ nome: name, email: email });
      await fetchMe();
      setSuccessMessage('Dados atualizados com sucesso');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error: unknown) {
      const errorResponse = error as { response?: { data?: { message?: string } } };
      setErrorMessage(errorResponse.response?.data?.message || 'Falha ao salvar perfil');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSavePassword = async () => {
    if (novaSenha.length < 6) {
      setErrorMessage('A nova senha deve ter no mínimo 6 caracteres');
      return;
    }
    if (novaSenha !== confirmarSenha) {
      setErrorMessage('As senhas não coincidem');
      return;
    }
    
    setIsSavingPassword(true);
    setSuccessMessage(null);
    setErrorMessage(null);
    try {
      await usersService.updateMe({ senhaAtual, novaSenha });
      setSenhaAtual('');
      setNovaSenha('');
      setConfirmarSenha('');
      setSuccessMessage('Senha atualizada com sucesso');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error: unknown) {
      const errorResponse = error as { response?: { data?: { message?: string } } };
      setErrorMessage(errorResponse.response?.data?.message || 'Senha atual incorreta');
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 animate-in fade-in duration-500 pb-10">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">Configurações</h2>
        <p className="text-sm text-muted-foreground">Gerencie suas informações e segurança da conta.</p>
      </div>

      {(successMessage || errorMessage) && (
        <div className={`flex items-center gap-3 p-3 rounded-lg border text-sm font-medium animate-in slide-in-from-top-2 ${successMessage ? 'bg-green-50 border-green-100 text-green-700' : 'bg-red-50 border-red-100 text-red-700'}`}>
          {successMessage ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          {successMessage || errorMessage}
        </div>
      )}

      <div className="grid gap-6">
        {/* Perfil */}
        <Card className="border-border/60 shadow-none overflow-hidden">
          <CardHeader className="pb-4 border-b border-border/40 bg-muted/[0.02]">
            <div className="flex items-center gap-2">
              <User size={18} className="text-brand" />
              <CardTitle className="text-lg">Perfil</CardTitle>
            </div>
            <p className="text-xs text-muted-foreground">Seu nome e e-mail principal de acesso.</p>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs font-semibold">Nome Completo</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Seu nome"
                  className="h-10 border-border/60 focus:ring-brand/10"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-semibold">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="h-10 border-border/60 focus:ring-brand/10"
                />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <Button onClick={handleSaveProfile} disabled={isSavingProfile} className="font-bold">
                {isSavingProfile ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Salvar alterações
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Segurança */}
        <Card className="border-border/60 shadow-none overflow-hidden">
          <CardHeader className="pb-4 border-b border-border/40 bg-muted/[0.02]">
            <div className="flex items-center gap-2">
              <Lock size={18} className="text-brand" />
              <CardTitle className="text-lg">Segurança</CardTitle>
            </div>
            <p className="text-xs text-muted-foreground">Mantenha sua conta protegida com uma senha forte.</p>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="senhaAtual" className="text-xs font-semibold">Senha Atual</Label>
                <Input
                  id="senhaAtual"
                  type="password"
                  value={senhaAtual}
                  onChange={(e) => setSenhaAtual(e.target.value)}
                  placeholder="••••••••"
                  className="h-10 border-border/60"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="novaSenha" className="text-xs font-semibold">Nova Senha</Label>
                <Input
                  id="novaSenha"
                  type="password"
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="h-10 border-border/60"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirmarSenha" className="text-xs font-semibold">Confirmar Senha</Label>
                <Input
                  id="confirmarSenha"
                  type="password"
                  value={confirmarSenha}
                  onChange={(e) => setConfirmarSenha(e.target.value)}
                  placeholder="Repita a nova senha"
                  className="h-10 border-border/60"
                />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <Button onClick={handleSavePassword} disabled={isSavingPassword} variant="outline" className="font-bold">
                {isSavingPassword ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Atualizar senha
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Conta */}
        <Card className="border-border/60 shadow-none overflow-hidden">
          <CardHeader className="pb-4 border-b border-border/40 bg-muted/[0.02]">
            <div className="flex items-center gap-2">
              <Wallet size={18} className="text-brand" />
              <CardTitle className="text-lg">Conta e Plano</CardTitle>
            </div>
            <p className="text-xs text-muted-foreground">Detalhes do seu plano e créditos ativos.</p>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium">Plano atual: <span className="capitalize text-brand font-bold">{accountPlan?.toLowerCase() || 'Free'}</span></p>
                <p className="text-xs text-muted-foreground">Você possui {credits} créditos disponíveis.</p>
              </div>
              <Button variant="ghost" className="text-xs font-bold text-brand hover:text-brand hover:bg-brand/5" onClick={() => window.location.search = '?state=PAYWALL'}>
                Ver planos
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

