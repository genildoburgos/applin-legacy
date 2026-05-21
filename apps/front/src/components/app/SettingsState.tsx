'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Check,
  CreditCard,
  Eye,
  EyeOff,
  HelpCircle,
  Loader2,
  Lock,
  MessageCircle,
  Monitor,
  Moon,
  FileBadge2,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useProfileForm } from '@/hooks/useProfileForm';
import { usePasswordForm } from '@/hooks/usePasswordForm';
import { FormFeedback } from '@/components/shared/FormFeedback';
import { trackEvent } from '@/lib/analytics';
import { SUPPORT_WHATSAPP_URL } from '@/lib/constants';
import { useBillingCatalog } from '@/hooks/useBillingCatalog';
import { useIntegratedCheckout } from '@/hooks/useIntegratedCheckout';
import { BillingCreditsSection } from '@/components/billing/BillingCreditsSection';
import { IntegratedCheckoutSheet } from '@/components/billing/IntegratedCheckoutSheet';
import { useTheme } from '@/components/providers/ThemeProvider';
import { THEME_PRESET, type ThemePreference } from '@/lib/theme';
import { SettingsFaq } from '@/components/app/SettingsFaq';
import { AdminSettingsSection } from '@/components/admin/AdminSettingsSection';
import { CandidateProfileSettingsSection } from '@/components/app/profile/CandidateProfileSettingsSection';

type SettingsSection = 'perfil' | 'perfil-base' | 'seguranca' | 'aparencia' | 'billing' | 'admin' | 'faq';

export function SettingsState() {
  const user = useAuthStore((s) => s.user);
  const credits = useAuthStore((s) => s.credits);
  const creditsExpiry = useAuthStore((s) => s.creditsExpiry);
  const isAdmin = user?.role === 'admin';
  const { theme, resolvedTheme, setTheme } = useTheme();

  const router = useRouter();
  const searchParams = useSearchParams();

  const resolveSectionFromQuery = (tab: string | null): SettingsSection | null => {
    if (tab === 'billing') return 'billing';
    if (tab === 'perfil') return 'perfil';
    if (tab === 'perfil-base') return 'perfil-base';
    if (tab === 'seguranca') return 'seguranca';
    if (tab === 'aparencia') return 'aparencia';
    if (tab === 'faq') return 'faq';
    if (tab === 'admin') return 'admin';
    return null;
  };

  const [localSection, setLocalSection] = useState<SettingsSection | null>(() =>
    resolveSectionFromQuery(searchParams.get('tab'))
  );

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
  const sectionFromState = tabFromQuery ?? localSection;
  const activeSection = !isAdmin && sectionFromState === 'admin' ? null : sectionFromState;
  const accordionValue = activeSection ?? '';

  useEffect(() => {
    trackEvent('settings_view');
  }, []);

  useEffect(() => {
    const hasLegacyRedirectFlags =
      searchParams.get('confirmPlans') === '1' || searchParams.has('plansSource');

    if (!hasLegacyRedirectFlags) return;

    const next = new URLSearchParams(searchParams.toString());
    next.delete('confirmPlans');
    next.delete('plansSource');
    const query = next.toString();
    router.replace(`/app/account${query ? `?${query}` : ''}`, { scroll: false });
  }, [router, searchParams]);

  const setActiveSection = (sectionId: SettingsSection | null) => {
    setLocalSection(sectionId);
    const next = new URLSearchParams(searchParams.toString());

    if (sectionId) next.set('tab', sectionId);
    else next.delete('tab');

    next.delete('confirmPlans');
    next.delete('plansSource');

    const query = next.toString();
    router.replace(`/app/account${query ? `?${query}` : ''}`, { scroll: false });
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
  ];

  return (
    <>
      <div className="mx-auto max-w-5xl animate-in pb-10 fade-in duration-500">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight">Configurações</h2>
            <p className="text-sm text-muted-foreground">Gerencie perfil, segurança, aparência e seus pacotes de currículos no mesmo fluxo.</p>
          </div>
          <Button
            variant="brand"
            className="h-9 rounded-md px-4 text-xs font-semibold uppercase tracking-wide"
            onClick={() => setActiveSection('billing')}
          >
            Ver pacotes
          </Button>
        </div>

        <Accordion
          type="single"
          collapsible
          value={accordionValue}
          onValueChange={(value) => {
            if (!value) {
              setActiveSection(null);
              return;
            }
            setActiveSection(value as SettingsSection);
          }}
          className="space-y-4"
        >
          <AccordionItem value="perfil" className="overflow-hidden rounded-2xl border border-border/60 bg-muted/5">
            <AccordionTrigger className="px-5 py-4 hover:no-underline">
              <div className="flex items-center gap-3 text-left">
                <User size={18} className="text-brand" />
                <div>
                  <p className="text-base font-semibold text-foreground">Perfil</p>
                  <p className="text-xs text-muted-foreground">Seu nome e e-mail principal de acesso.</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="border-t border-border/40 px-5 pt-5 pb-5">
              <div className="space-y-5">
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
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="perfil-base" className="overflow-hidden rounded-2xl border border-border/60 bg-muted/5">
            <AccordionTrigger className="px-5 py-4 hover:no-underline">
              <div className="flex items-center gap-3 text-left">
                <FileBadge2 size={18} className="text-brand" />
                <div>
                  <p className="text-base font-semibold text-foreground">Perfil Base</p>
                  <p className="text-xs text-muted-foreground">Configure o currículo base usado em todas as novas gerações.</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="border-t border-border/40 px-5 pt-5 pb-5">
              <CandidateProfileSettingsSection />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="seguranca" className="overflow-hidden rounded-2xl border border-border/60 bg-muted/5">
            <AccordionTrigger className="px-5 py-4 hover:no-underline">
              <div className="flex items-center gap-3 text-left">
                <Lock size={18} className="text-brand" />
                <div>
                  <p className="text-base font-semibold text-foreground">Segurança</p>
                  <p className="text-xs text-muted-foreground">Mantenha sua conta protegida com uma senha forte.</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="border-t border-border/40 px-5 pt-5 pb-5">
              <div className="space-y-5">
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
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="aparencia" className="overflow-hidden rounded-2xl border border-border/60 bg-muted/5">
            <AccordionTrigger className="px-5 py-4 hover:no-underline">
              <div className="flex items-center gap-3 text-left">
                <Monitor size={18} className="text-brand" />
                <div>
                  <p className="text-base font-semibold text-foreground">Aparência</p>
                  <p className="text-xs text-muted-foreground">Escolha o tema visual da sua experiência no dashboard.</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="border-t border-border/40 px-5 pt-5 pb-5">
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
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
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="billing" className="overflow-hidden rounded-2xl border border-border/60 bg-muted/5">
            <AccordionTrigger className="px-5 py-4 hover:no-underline">
              <div className="flex items-center gap-3 text-left">
                <CreditCard size={18} className="text-brand" />
                <div>
                  <p className="text-base font-semibold text-foreground">Pacotes e créditos</p>
                  <p className="text-xs text-muted-foreground">Compre pacotes de créditos e continue adaptando para novas vagas.</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="border-t border-border/40 px-5 pt-5 pb-5">
              <BillingCreditsSection
                credits={credits}
                creditsExpiry={creditsExpiry}
                offers={offers}
                isLoadingOffers={isLoading}
                offersError={error}
                isProcessingPackage={isProcessingPackage}
                onBuyPackage={handleBuyPackage}
              />

              {/* Trust note */}
              <div className="mt-5 flex flex-col items-start gap-3 rounded-lg border border-border/40 bg-muted/10 px-4 py-3 sm:flex-row sm:items-center sm:gap-5">
                <a
                  href="/reembolso"
                  className="flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  Garantia de 7 dias
                </a>
                <span className="hidden h-3 w-px bg-border sm:block" aria-hidden />
                <a
                  href={SUPPORT_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  <MessageCircle className="h-4 w-4 text-[#25D366]" />
                  Precisa de ajuda?
                </a>
              </div>
            </AccordionContent>
          </AccordionItem>

          {isAdmin ? <AdminSettingsSection /> : null}

          <AccordionItem value="faq" className="overflow-hidden rounded-2xl border border-border/60 bg-muted/5">
            <AccordionTrigger className="px-5 py-4 hover:no-underline">
              <div className="flex items-center gap-3 text-left">
                <HelpCircle size={18} className="text-brand" />
                <div>
                  <p className="text-base font-semibold text-foreground">Ajuda e Dúvidas</p>
                  <p className="text-xs text-muted-foreground">Respostas rápidas sobre créditos, geração e uso da plataforma.</p>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="border-t border-border/40 px-5 pt-5 pb-5">
              <SettingsFaq />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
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
