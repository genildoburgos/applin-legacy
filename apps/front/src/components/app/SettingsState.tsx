'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Check, ChevronRight, CreditCard, Eye, EyeOff, Loader2, Lock, Monitor, Moon, Sun, User, Wallet } from 'lucide-react';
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
import { useBillingCatalog } from '@/hooks/useBillingCatalog';
import { useIntegratedCheckout } from '@/hooks/useIntegratedCheckout';
import { BillingCreditsSection } from '@/components/billing/BillingCreditsSection';
import { IntegratedCheckoutSheet } from '@/components/billing/IntegratedCheckoutSheet';
import { useTheme } from '@/components/providers/ThemeProvider';
import { THEME_PRESET, type ThemePreference } from '@/lib/theme';

type SettingsSection = 'perfil' | 'seguranca' | 'aparencia' | 'conta' | 'billing';

export function SettingsState() {
  const credits = useAuthStore((s) => s.credits);
  const creditsExpiry = useAuthStore((s) => s.creditsExpiry);
  const { theme, resolvedTheme, setTheme } = useTheme();

  const router = useRouter();
  const searchParams = useSearchParams();

  const resolveSectionFromQuery = (tab: string | null): SettingsSection | null => {
    if (tab === 'billing') return 'billing';
    if (tab === 'perfil') return 'perfil';
    if (tab === 'seguranca') return 'seguranca';
    if (tab === 'aparencia') return 'aparencia';
    if (tab === 'conta') return 'conta';
    return null;
  };

  const [localSection, setLocalSection] = useState<SettingsSection>(() => {
    const initialSection = resolveSectionFromQuery(searchParams.get('tab'));
    return initialSection ?? 'perfil';
  });

  const profile = useProfileForm();
  const security = usePasswordForm();
  const { offers, isLoading, error } = useBillingCatalog();
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    checkoutUrl,
    preferenceId,
    isProcessingPackage,
    startCheckout,
  } = useIntegratedCheckout();

  const tabFromQuery = useMemo(() => resolveSectionFromQuery(searchParams.get('tab')), [searchParams]);
  const activeSection = tabFromQuery ?? localSection;

  useEffect(() => {
    trackEvent('settings_view');
  }, []);

  useEffect(() => {
    if (!tabFromQuery) return;
    const section = document.getElementById(tabFromQuery);
    if (!section) return;
    const timer = window.setTimeout(() => {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
    return () => window.clearTimeout(timer);
  }, [tabFromQuery]);

  const goToSection = (sectionId: SettingsSection) => {
    setLocalSection(sectionId);
    const next = new URLSearchParams(searchParams.toString());

    if (sectionId !== 'perfil') next.set('tab', sectionId);
    else next.delete('tab');

    const query = next.toString();
    router.replace(`/app/account${query ? `?${query}` : ''}`, { scroll: false });

    const section = document.getElementById(sectionId);
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBuyPackage = (packageId: string) => {
    void startCheckout(packageId, {
      source: 'settings_billing',
      returnUrl: '/app/account?tab=billing',
    });
  };

  const themeOptions: Array<{
    description: string;
    icon: typeof Moon;
    id: ThemePreference;
    title: string;
  }> = [
    {
      id: THEME_PRESET.OBSIDIAN,
      title: 'Obsidian (Escuro)',
      description: 'Tema premium escuro inspirado em Linear/Raycast.',
      icon: Moon,
    },
    {
      id: THEME_PRESET.LIGHT,
      title: 'Claro',
      description: 'Interface clara para ambientes com muita iluminação.',
      icon: Sun,
    },
    {
      id: THEME_PRESET.SYSTEM,
      title: 'Sistema',
      description: 'Segue automaticamente a preferência do sistema.',
      icon: Monitor,
    },
  ];

  return (
    <>
      <div className="mx-auto max-w-6xl animate-in fade-in duration-500 pb-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight">Configurações</h2>
            <p className="text-sm text-muted-foreground">Gerencie perfil, segurança, aparência e créditos no mesmo fluxo.</p>
          </div>
          <Button
            variant="brand"
            className="h-9 rounded-md px-4 text-xs font-semibold uppercase tracking-wide"
            onClick={() => goToSection('billing')}
          >
            Comprar Créditos
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="h-fit rounded-2xl border border-border/50 bg-muted/4 p-3 lg:sticky lg:top-6">
            <p className="px-2 pb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Navegação</p>
            <nav className="space-y-1" aria-label="Configurações da conta">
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
                  Segurança
                </span>
                <ChevronRight size={14} />
              </Button>
              <Button
                variant="ghost"
                className={`w-full justify-between rounded-lg px-2.5 text-sm ${activeSection === 'aparencia' ? 'bg-brand/10 text-brand hover:bg-brand/15 hover:text-brand' : 'text-muted-foreground hover:text-foreground'}`}
                onClick={() => goToSection('aparencia')}
              >
                <span className="flex items-center gap-2">
                  <Monitor size={14} />
                  Aparência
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
              <Button
                variant="ghost"
                className={`w-full justify-between rounded-lg px-2.5 text-sm ${activeSection === 'billing' ? 'bg-brand/10 text-brand hover:bg-brand/15 hover:text-brand' : 'text-muted-foreground hover:text-foreground'}`}
                onClick={() => goToSection('billing')}
              >
                <span className="flex items-center gap-2">
                  <CreditCard size={14} />
                  Faturamento e Créditos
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
                    <Label htmlFor="name" className="text-xs font-semibold">Nome completo</Label>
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
                      'Salvar alterações'
                    ) : (
                      'Sem alterações'
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card id="seguranca" className="border-border/60 shadow-none overflow-hidden">
              <CardHeader className="pb-4 border-b border-border/40 bg-muted/2">
                <div className="flex items-center gap-2">
                  <Lock size={18} className="text-brand" />
                  <CardTitle className="text-lg">Segurança</CardTitle>
                </div>
                <p className="text-xs text-muted-foreground">Mantenha sua conta protegida com uma senha forte.</p>
              </CardHeader>
              <CardContent className="pt-6 space-y-5">
                <FormFeedback error={security.error} success={security.success} />

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="senhaAtual" className="text-xs font-semibold">Senha atual</Label>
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
                    <Label htmlFor="novaSenha" className="text-xs font-semibold">Nova senha</Label>
                    <div className="relative">
                      <Input
                        id="novaSenha"
                        type={security.showNewPassword ? 'text' : 'password'}
                        value={security.novaSenha}
                        onChange={(e) => {
                          security.setNovaSenha(e.target.value);
                          if (security.error) security.setError(null);
                        }}
                        placeholder="Mínimo 6 caracteres"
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
                    <Label htmlFor="confirmarSenha" className="text-xs font-semibold">Confirmar senha</Label>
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
                        aria-label={security.showConfirmPassword ? 'Ocultar confirmação de senha' : 'Mostrar confirmação de senha'}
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
                          Mínimo de 6 caracteres
                        </div>
                        <div className={`flex items-center gap-2 text-xs ${security.passwordRules.match ? 'text-green-600' : 'text-muted-foreground'}`}>
                          {security.passwordRules.match ? <Check size={14} /> : <div className="w-3.5 h-3.5 rounded-full border border-muted-foreground/30" />}
                          Senhas coincidem
                        </div>
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        Dica: use letras maiúsculas, minúsculas, números e símbolos para uma senha mais forte.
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

            <Card id="aparencia" className="border-border/60 shadow-none overflow-hidden">
              <CardHeader className="pb-4 border-b border-border/40 bg-muted/2">
                <div className="flex items-center gap-2">
                  <Monitor size={18} className="text-brand" />
                  <CardTitle className="text-lg">Aparência</CardTitle>
                </div>
                <p className="text-xs text-muted-foreground">
                  Escolha o tema visual da sua experiência no dashboard.
                </p>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  {themeOptions.map((option) => {
                    const isSelected = theme === option.id;
                    const Icon = option.icon;

                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setTheme(option.id)}
                        className={`group relative rounded-xl border p-4 text-left transition-all duration-(--duration-base) ease-(--ease-standard) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/35 ${isSelected ? 'border-brand bg-brand/10' : 'border-border bg-card hover:border-brand/35 hover:bg-muted/40'}`}
                      >
                        <div className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border/60 bg-background/80 text-text-secondary group-hover:text-text-primary">
                          <Icon size={16} />
                        </div>
                        <p className={`text-sm font-semibold ${isSelected ? 'text-brand' : 'text-text-primary'}`}>{option.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{option.description}</p>
                        <span
                          className={`absolute right-3 top-3 inline-flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${isSelected ? 'border-brand bg-brand text-brand-foreground' : 'border-border bg-transparent text-transparent'}`}
                          aria-hidden="true"
                        >
                          <Check size={12} />
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-muted-foreground">
                  Tema ativo: <span className="font-medium text-text-primary">{resolvedTheme === THEME_PRESET.OBSIDIAN ? 'Obsidian (Escuro)' : 'Claro'}</span>
                  {theme === THEME_PRESET.SYSTEM ? ' (seguindo o sistema)' : ''}
                </p>
              </CardContent>
            </Card>

            <Card id="conta" className="border-border/60 shadow-none overflow-hidden">
              <CardHeader className="pb-4 border-b border-border/40 bg-muted/2">
                <div className="flex items-center gap-2">
                  <Wallet size={18} className="text-brand" />
                  <CardTitle className="text-lg">Conta</CardTitle>
                </div>
                <p className="text-xs text-muted-foreground">Resumo da sua conta e uso atual.</p>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Você possui {credits} créditos disponíveis.</p>
                  </div>
                  <Button
                    variant="ghost"
                    className="text-xs font-semibold text-brand hover:bg-brand/5 hover:text-brand"
                    onClick={() => {
                      trackEvent('go_to_plans_click', { source: 'settings' });
                      goToSection('billing');
                    }}
                  >
                    Ir para Faturamento e Créditos
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card id="billing" className="border-border/60 shadow-none overflow-hidden">
              <CardHeader className="pb-4 border-b border-border/40 bg-muted/2">
                <div className="flex items-center gap-2">
                  <CreditCard size={18} className="text-foreground" />
                  <CardTitle className="text-lg">Faturamento e Créditos</CardTitle>
                </div>
                <p className="text-xs text-muted-foreground">Faça recargas sem sair da plataforma.</p>
              </CardHeader>
              <CardContent className="pt-6">
                <BillingCreditsSection
                  credits={credits}
                  creditsExpiry={creditsExpiry}
                  offers={offers}
                  isLoadingOffers={isLoading}
                  offersError={error}
                  isProcessingPackage={isProcessingPackage}
                  onBuyPackage={handleBuyPackage}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <IntegratedCheckoutSheet
        open={isCheckoutOpen}
        onOpenChange={setIsCheckoutOpen}
        checkoutUrl={checkoutUrl}
        preferenceId={preferenceId}
      />
    </>
  );
}
