'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Eye, EyeOff, Loader2, Lock, User, Wallet, Zap } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useProfileForm } from '@/hooks/useProfileForm';
import { usePasswordForm } from '@/hooks/usePasswordForm';
import { FormFeedback } from '@/components/shared/FormFeedback';
import { trackEvent } from '@/lib/analytics';

export function SettingsState() {
  const credits = useAuthStore((s) => s.credits);
  const router = useRouter();

  const profile = useProfileForm();
  const security = usePasswordForm();

  useEffect(() => {
    trackEvent('settings_view');
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-8 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">Configuracoes</h2>
          <p className="text-sm text-muted-foreground">Gerencie suas informacoes e seguranca da conta.</p>
        </div>
        <Button
          variant="outline"
          className="flex items-center gap-2 rounded-xl bg-brand/10 px-4 py-2 text-sm font-bold text-brand transition-colors hover:bg-brand hover:text-white border border-brand/20 shadow-sm"
          onClick={() => router.push('/app/account/billing')}
        >
          <Zap size={16} className="fill-current" />
          Adquirir Créditos
        </Button>
      </div>

      <div className="grid gap-6">
        <Card className="border-border/60 shadow-none overflow-hidden">
          <CardHeader className="pb-4 border-b border-border/40 bg-muted/[0.02]">
            <div className="flex items-center gap-2">
              <User size={18} className="text-brand" />
              <CardTitle className="text-lg">Perfil</CardTitle>
            </div>
            <p className="text-xs text-muted-foreground">Seu nome e e-mail principal de acesso.</p>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <FormFeedback error={profile.error} success={profile.success} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs font-semibold">Nome Completo</Label>
                <Input
                  id="name"
                  value={profile.name}
                  onChange={(e) => {
                    profile.setName(e.target.value);
                    if (profile.error) profile.setError(null);
                  }}
                  placeholder="Seu nome"
                  className="h-10 border-border/60 focus:ring-brand/10"
                />
                {profile.isDirty && profile.nameError ? (
                  <p className="text-xs text-red-600">{profile.nameError}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-semibold">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  value={profile.email}
                  onChange={(e) => {
                    profile.setEmail(e.target.value);
                    if (profile.error) profile.setError(null);
                  }}
                  placeholder="seu@email.com"
                  className="h-10 border-border/60 focus:ring-brand/10"
                />
                {profile.isDirty && profile.emailError ? (
                  <p className="text-xs text-red-600">{profile.emailError}</p>
                ) : null}
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <Button
                onClick={profile.handleSave}
                disabled={profile.isSaving || !profile.isDirty || !profile.isValid}
                className="w-full font-bold sm:w-auto sm:min-w-[140px]"
              >
                {profile.isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : profile.isDirty ? (
                  'Salvar alteracoes'
                ) : (
                  'Sem alteracoes'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-none overflow-hidden">
          <CardHeader className="pb-4 border-b border-border/40 bg-muted/[0.02]">
            <div className="flex items-center gap-2">
              <Lock size={18} className="text-brand" />
              <CardTitle className="text-lg">Seguranca</CardTitle>
            </div>
            <p className="text-xs text-muted-foreground">Mantenha sua conta protegida com uma senha forte.</p>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <FormFeedback error={security.error} success={security.success} />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="senhaAtual" className="text-xs font-semibold">Senha Atual</Label>
                <div className="relative">
                  <Input
                    id="senhaAtual"
                    type={security.showCurrentPassword ? 'text' : 'password'}
                    value={security.senhaAtual}
                    onChange={(e) => {
                      security.setSenhaAtual(e.target.value);
                      if (security.error) security.setError(null);
                    }}
                    placeholder="********"
                    className="h-10 border-border/60 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => security.setShowCurrentPassword(!security.showCurrentPassword)}
                    aria-label={security.showCurrentPassword ? 'Ocultar senha atual' : 'Mostrar senha atual'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {security.showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="novaSenha" className="text-xs font-semibold">Nova Senha</Label>
                <div className="relative">
                  <Input
                    id="novaSenha"
                    type={security.showNewPassword ? 'text' : 'password'}
                    value={security.novaSenha}
                    onChange={(e) => {
                      security.setNovaSenha(e.target.value);
                      if (security.error) security.setError(null);
                    }}
                    placeholder="Minimo 6 caracteres"
                    className="h-10 border-border/60 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => security.setShowNewPassword(!security.showNewPassword)}
                    aria-label={security.showNewPassword ? 'Ocultar nova senha' : 'Mostrar nova senha'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {security.showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirmarSenha" className="text-xs font-semibold">Confirmar Senha</Label>
                <div className="relative">
                  <Input
                    id="confirmarSenha"
                    type={security.showConfirmPassword ? 'text' : 'password'}
                    value={security.confirmarSenha}
                    onChange={(e) => {
                      security.setConfirmarSenha(e.target.value);
                      if (security.error) security.setError(null);
                    }}
                    placeholder="Repita a nova senha"
                    className="h-10 border-border/60 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => security.setShowConfirmPassword(!security.showConfirmPassword)}
                    aria-label={security.showConfirmPassword ? 'Ocultar confirmacao de senha' : 'Mostrar confirmacao de senha'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {security.showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
              <div className={`flex items-center gap-2 text-xs ${security.passwordRules.minLength ? 'text-green-600' : 'text-muted-foreground'}`}>
                {security.passwordRules.minLength ? <Check size={14} /> : <div className="w-3.5 h-3.5 rounded-full border border-muted-foreground/30" />}
                Minimo de 6 caracteres
              </div>
              <div className={`flex items-center gap-2 text-xs ${security.passwordRules.match ? 'text-green-600' : 'text-muted-foreground'}`}>
                {security.passwordRules.match ? <Check size={14} /> : <div className="w-3.5 h-3.5 rounded-full border border-muted-foreground/30" />}
                Senhas coincidem
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Dica: use letras maiusculas, minusculas, numeros e simbolos para uma senha mais forte.
            </p>

            <div className="flex justify-end pt-2">
              <Button
                onClick={security.handleSave}
                disabled={security.isSaving || !security.isDirty || !security.isValid}
                variant="outline"
                className="w-full font-bold sm:w-auto sm:min-w-[140px]"
              >
                {security.isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Atualizando...
                  </>
                ) : (
                  'Atualizar senha'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-none overflow-hidden">
          <CardHeader className="pb-4 border-b border-border/40 bg-muted/[0.02]">
            <div className="flex items-center gap-2">
              <Wallet size={18} className="text-brand" />
              <CardTitle className="text-lg">Conta</CardTitle>
            </div>
            <p className="text-xs text-muted-foreground">Detalhes dos seus créditos ativos.</p>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Você possui {credits} créditos disponíveis.</p>
              </div>
              <Button
                variant="ghost"
                className="text-xs font-bold text-brand hover:text-brand hover:bg-brand/5"
                onClick={() => {
                  logger.log('go_to_plans_click', { source: 'settings' });
                  router.push('/app/account/billing');
                }}
              >
                Comprar créditos
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
