'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, ChevronRight, Eye, EyeOff, Loader2, Lock, User, Wallet, Zap } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useProfileForm } from '@/hooks/useProfileForm';
import { usePasswordForm } from '@/hooks/usePasswordForm';
import { FormFeedback } from '@/components/shared/FormFeedback';
import { trackEvent } from '@/lib/analytics';

export function SettingsState() {
  const credits = useAuthStore((s) => s.credits);
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<'perfil' | 'seguranca' | 'conta'>('perfil');

  const profile = useProfileForm();
  const security = usePasswordForm();

  useEffect(() => {
    trackEvent('settings_view');
  }, []);

  const goToSection = (sectionId: 'perfil' | 'seguranca' | 'conta') => {
    setActiveSection(sectionId);
    const section = document.getElementById(sectionId);
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="mx-auto max-w-6xl animate-in fade-in duration-500 pb-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">Configuracoes</h2>
          <p className="text-sm text-muted-foreground">Ajuste sua conta com foco em perfil, seguranca e creditos.</p>
        </div>
        <Button
          variant="outline"
          className="flex items-center gap-2 rounded-xl border border-brand/20 bg-brand/10 px-4 py-2 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
          onClick={() => router.push('/app/account/billing')}
        >
          <Zap size={16} className="fill-current" />
          Adquirir Creditos
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-border/50 bg-muted/4 p-3 lg:sticky lg:top-6">
          <p className="px-2 pb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Navegacao</p>
          <nav className="space-y-1" aria-label="Configuracoes da conta">
            <Button
              variant="ghost"
              className={`w-full justify-between rounded-lg px-2.5 text-sm ${activeSection === 'perfil' ? 'bg-brand/10 text-brand hover:bg-brand/15 hover:text-brand' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => goToSection('perfil')}
            >
              <span className="flex items-center gap-2">
                <User size={14} />
                Perfil
              </span>
              <ChevronRight size={14} />
            </Button>
            <Button
              variant="ghost"
              className={`w-full justify-between rounded-lg px-2.5 text-sm ${activeSection === 'seguranca' ? 'bg-brand/10 text-brand hover:bg-brand/15 hover:text-brand' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => goToSection('seguranca')}
            >
              <span className="flex items-center gap-2">
                <Lock size={14} />
                Seguranca
              </span>
              <ChevronRight size={14} />
            </Button>
            <Button
              variant="ghost"
              className={`w-full justify-between rounded-lg px-2.5 text-sm ${activeSection === 'conta' ? 'bg-brand/10 text-brand hover:bg-brand/15 hover:text-brand' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => goToSection('conta')}
            >
              <span className="flex items-center gap-2">
                <Wallet size={14} />
                Conta
              </span>
              <ChevronRight size={14} />
            </Button>
          </nav>
        </aside>

        <div className="space-y-6">
          <Card id="perfil" className="border-border/60 shadow-none overflow-hidden">
            <CardHeader className="pb-4 border-b border-border/40 bg-muted/2">
              <div className="flex items-center gap-2">
                <User size={18} className="text-brand" />
                <CardTitle className="text-lg">Perfil</CardTitle>
              </div>
              <p className="text-xs text-muted-foreground">Seu nome e e-mail principal de acesso.</p>
            </CardHeader>
            <CardContent className="pt-6 space-y-5">
              <FormFeedback error={profile.error} success={profile.success} />

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
                  className="w-full font-semibold sm:w-auto sm:min-w-[140px]"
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

          <Card id="seguranca" className="border-border/60 shadow-none overflow-hidden">
            <CardHeader className="pb-4 border-b border-border/40 bg-muted/2">
              <div className="flex items-center gap-2">
                <Lock size={18} className="text-brand" />
                <CardTitle className="text-lg">Seguranca</CardTitle>
              </div>
              <p className="text-xs text-muted-foreground">Mantenha sua conta protegida com uma senha forte.</p>
            </CardHeader>
            <CardContent className="pt-6 space-y-5">
              <FormFeedback error={security.error} success={security.success} />

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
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

              <Accordion type="single" collapsible className="rounded-xl border border-border/40 px-4">
                <AccordionItem value="password-tips" className="border-b-0">
                  <AccordionTrigger className="py-3 text-xs font-medium text-muted-foreground hover:no-underline">
                    Regras e dicas de senha
                  </AccordionTrigger>
                  <AccordionContent className="pb-4">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className={`flex items-center gap-2 text-xs ${security.passwordRules.minLength ? 'text-green-600' : 'text-muted-foreground'}`}>
                        {security.passwordRules.minLength ? <Check size={14} /> : <div className="w-3.5 h-3.5 rounded-full border border-muted-foreground/30" />}
                        Minimo de 6 caracteres
                      </div>
                      <div className={`flex items-center gap-2 text-xs ${security.passwordRules.match ? 'text-green-600' : 'text-muted-foreground'}`}>
                        {security.passwordRules.match ? <Check size={14} /> : <div className="w-3.5 h-3.5 rounded-full border border-muted-foreground/30" />}
                        Senhas coincidem
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Dica: use letras maiusculas, minusculas, numeros e simbolos para uma senha mais forte.
                    </p>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              <div className="flex justify-end pt-2">
                <Button
                  onClick={security.handleSave}
                  disabled={security.isSaving || !security.isDirty || !security.isValid}
                  variant="outline"
                  className="w-full font-semibold sm:w-auto sm:min-w-[140px]"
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

          <Card id="conta" className="border-border/60 shadow-none overflow-hidden">
            <CardHeader className="pb-4 border-b border-border/40 bg-muted/2">
              <div className="flex items-center gap-2">
                <Wallet size={18} className="text-brand" />
                <CardTitle className="text-lg">Conta</CardTitle>
              </div>
              <p className="text-xs text-muted-foreground">Detalhes dos seus creditos ativos.</p>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Voce possui {credits} creditos disponiveis.</p>
                </div>
                <Button
                  variant="ghost"
                  className="text-xs font-semibold text-brand hover:bg-brand/5 hover:text-brand"
                  onClick={() => {
                    trackEvent('go_to_plans_click', { source: 'settings' });
                    router.push('/app/account/billing');
                  }}
                >
                  Comprar creditos
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
