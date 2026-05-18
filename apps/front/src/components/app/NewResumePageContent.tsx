'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Info, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import GuidedHeroForm from '@/components/curriculos/GuidedHeroForm';
import EditResumeModal from '@/components/curriculos/EditResumeModal';
import { GeneratingState } from './GeneratingState';
import { useAuthStore } from '@/store/authStore';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useResumeGeneration } from '@/hooks/useResumeGeneration';
import { useBillingCatalog } from '@/hooks/useBillingCatalog';
import { useIntegratedCheckout } from '@/hooks/useIntegratedCheckout';
import { ContextualCreditPaywall } from '@/components/billing/ContextualCreditPaywall';
import { IntegratedCheckoutSheet } from '@/components/billing/IntegratedCheckoutSheet';
import { motion } from 'framer-motion';
import { useCandidateProfile } from '@/hooks/useCandidateProfile';
import {
  isCandidateProfileIncomplete,
  normalizeCandidateProfileMasterData,
} from '@/lib/candidateProfile';
import { trackEvent } from '@/lib/analytics';

const GENERATION_STATES = new Set(['GENERATING', 'ANALYZING', 'RENDERING']);

const STEPS = [
  {
    number: 1,
    title: 'Entendemos a vaga',
    description: 'Identificamos requisitos, responsabilidades e palavras-chave importantes.',
  },
  {
    number: 2,
    title: 'Usamos seu Perfil Base',
    description: 'Aplicamos seu perfil salvo para gerar uma versão adaptada sem reenviar currículo.',
  },
  {
    number: 3,
    title: 'Adaptamos sem inventar',
    description: 'Reorganizamos e destacamos suas experiências reais para a vaga.',
  },
  {
    number: 4,
    title: 'Você revisa e decide',
    description: 'Confira tudo, ajuste se quiser e baixe o PDF final.',
  },
] as const;

export function NewResumePageContent() {
  const router = useRouter();
  const flow = useCurriculosFlowStore();
  const credits = useAuthStore((s) => s.credits);
  const creditsExpiry = useAuthStore((s) => s.creditsExpiry);

  const { runGeneration, cancelGeneration } = useResumeGeneration();
  const { offers, isLoading: isBillingLoading, error: billingError } = useBillingCatalog();
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    checkoutUrl,
    preferenceId,
    isProcessingPackage,
    startCheckout,
  } = useIntegratedCheckout();

  const {
    profile,
    isLoading: isLoadingProfile,
    isSaving: isSavingProfile,
    error: profileError,
    loadProfile,
    saveProfile,
  } = useCandidateProfile();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [contextualPaywallOpen, setContextualPaywallOpen] = useState(false);
  const [profileSuccessMessage, setProfileSuccessMessage] = useState<string | null>(null);

  const hasProfile = Boolean(profile?.id);
  const isGenerating = GENERATION_STATES.has(flow.fsmState);
  const profileUpdatedAtLabel = profile?.updatedAt
    ? new Date(profile.updatedAt).toLocaleString('pt-BR')
    : 'não informado';
  const profileIncomplete = isCandidateProfileIncomplete(
    (profile?.masterData as Record<string, unknown> | undefined) ?? undefined,
  );

  useEffect(() => {
    const syncProfile = async () => {
      const loadedProfile = await loadProfile();
      const hasLoadedProfile = Boolean(loadedProfile?.id);
      trackEvent('candidate_profile_viewed', { hasCandidateProfile: hasLoadedProfile });

      if (loadedProfile?.id) {
        useCurriculosFlowStore.setState({
          candidateId: loadedProfile.id,
          file: null,
          sourceFileMeta: null,
          sourceMode: null,
          rawText: '',
        });
        trackEvent('generation_profile_base_viewed', {
          hasCandidateProfile: true,
          candidateId: loadedProfile.id,
        });
      } else {
        useCurriculosFlowStore.setState({ candidateId: null, file: null, sourceFileMeta: null, sourceMode: null, rawText: '' });
      }
    };

    void syncProfile();
  }, [loadProfile]);

  const canSubmit = useMemo(() => {
    return Boolean(flow.jobDescription.trim()) && hasProfile;
  }, [flow.jobDescription, hasProfile]);

  const startFlow = async () => {
    if (!hasProfile) {
      const message = 'Crie seu Perfil Base antes de gerar um novo currículo.';
      flow.setError(message);
      trackEvent('generation_blocked_missing_candidate_profile', {
        hasCandidateProfile: false,
      });
      return;
    }

    if (!canSubmit) {
      flow.setError('Informe a descrição da vaga para continuar.');
      return;
    }

    flow.setError(null);
    flow.persistDraft();
    setConfirmOpen(true);
  };

  const confirmAndGenerate = async () => {
    setConfirmOpen(false);

    if (!credits || credits <= 0) {
      setContextualPaywallOpen(true);
      return;
    }

    const trimmedJob = flow.jobDescription.trim();
    if (!trimmedJob) {
      flow.setError('A descrição da vaga é obrigatória para a geração.');
      return;
    }

    if (!profile?.id) {
      flow.setError('Crie seu Perfil Base antes de gerar um novo currículo.');
      return;
    }

    useCurriculosFlowStore.setState({
      candidateId: profile.id,
      file: null,
      sourceFileMeta: null,
      sourceMode: null,
      rawText: '',
    });

    trackEvent('generation_started_from_candidate_profile', {
      candidateId: profile.id,
      targetLanguage: flow.targetLanguage,
      templateId: flow.selectedTemplate,
      hasCandidateProfile: true,
    });

    await runGeneration(
      () => {
        setContextualPaywallOpen(true);
      },
      undefined,
      async ({ resumeId, analysis }) => {
        if (analysis) {
          sessionStorage.setItem(`analysis_${resumeId}`, JSON.stringify(analysis));
        }
        router.replace(`/app/resumes/${resumeId}?analysis=1`);
      }
    );
  };

  const handleSaveProfile = async (nextMasterData: Record<string, unknown>) => {
    if (!profile?.id) return;

    await saveProfile({
      masterData: nextMasterData,
    });

    useCurriculosFlowStore.setState({ candidateId: profile.id });
    setProfileSuccessMessage('Perfil Base atualizado com sucesso.');
    flow.setError(null);

    trackEvent('candidate_profile_updated', {
      candidateId: profile.id,
      source: 'new_resume_modal',
    });
  };

  const handleBuyFromPaywall = useCallback((packageId: string) => {
    void startCheckout(packageId, {
      source: 'contextual_paywall_new_resume',
      returnUrl: '/app/resumes/new',
    });
  }, [startCheckout]);

  if (isGenerating) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-8">
        <GeneratingState fsmState={flow.fsmState} onCancel={cancelGeneration} />
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto w-full max-w-7xl animate-in space-y-6 px-4 pb-12 pt-6 fade-in duration-700 sm:px-6">
        <div className="space-y-1">
          <Button
            variant="ghost"
            size="sm"
            className="mb-2 -ml-2 text-xs text-muted-foreground hover:text-foreground"
            onClick={() => router.push('/app/resumes')}
          >
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Voltar
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Novo currículo
          </h1>
          <p className="text-sm text-muted-foreground">
            Gere novas versões usando seu Perfil Base salvo para reduzir fricção.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-border/70 bg-surface/40 p-4">
              {isLoadingProfile ? (
                <p className="text-sm text-muted-foreground">Carregando seu Perfil Base...</p>
              ) : hasProfile ? (
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Usaremos seu Perfil Base para esta geração.</p>
                    <p className="text-xs text-muted-foreground">
                      Você pode revisar ou atualizar antes de gerar.
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Última atualização: {profileUpdatedAtLabel}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setProfileSuccessMessage(null);
                        setEditProfileOpen(true);
                        trackEvent('generation_profile_base_modal_opened', {
                          candidateId: profile?.id,
                        });
                      }}
                    >
                      Revisar/Atualizar perfil
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => router.push('/app/account?tab=perfil-base')}
                    >
                      Gerenciar em Conta
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-foreground">
                    Crie seu Perfil Base para gerar sem reenviar currículo toda vez.
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Depois de salvar seu Perfil Base, você volta aqui e gera apenas colando a vaga.
                  </p>
                  <Button
                    variant="brand"
                    size="sm"
                    onClick={() => router.push('/app/account?tab=perfil-base')}
                  >
                    Criar Perfil Base agora
                  </Button>
                </div>
              )}
            </div>

            {hasProfile && profileIncomplete ? (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">
                <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
                  Seu Perfil Base parece incompleto. Recomendamos revisar antes de gerar para melhorar o resultado.
                </p>
              </div>
            ) : null}

            {profileError ? (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3">
                <p className="text-xs font-medium text-destructive">{profileError}</p>
              </div>
            ) : null}

            {profileSuccessMessage ? (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{profileSuccessMessage}</p>
              </div>
            ) : null}

            <GuidedHeroForm
              jobDescription={flow.jobDescription}
              rawText=""
              sourceMode={null}
              fileName={null}
              targetLanguage={flow.targetLanguage}
              selectedTemplate={flow.selectedTemplate}
              isSubmitting={isGenerating}
              onJobDescriptionChange={(value) => {
                flow.setDraftFields({ jobDescription: value });
                flow.persistDraft();
              }}
              onRawTextChange={() => undefined}
              onTargetLanguageChange={(value) => {
                flow.setDraftFields({ targetLanguage: value });
                flow.persistDraft();
              }}
              onTemplateChange={(value) => {
                flow.setDraftFields({ selectedTemplate: value });
                flow.persistDraft();
              }}
              onSourceModeChange={() => undefined}
              onFileChange={() => undefined}
              onSubmit={() => void startFlow()}
              widthVariant="wide"
              isFlat
              profileMode
              submitDisabled={!hasProfile || isLoadingProfile}
            />

            {flow.error ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4"
              >
                <div className="h-2 w-2 animate-pulse rounded-full bg-destructive" />
                <p className="text-sm font-bold text-destructive">{flow.error}</p>
              </motion.div>
            ) : null}
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-8 space-y-6">
              <div className="rounded-xl border border-border bg-surface/50 p-6">
                <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground">
                  Como funciona
                </h3>
                <ol className="space-y-5">
                  {STEPS.map((step) => (
                    <li key={step.number} className="flex gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand/10 text-[10px] font-bold text-brand">
                        {step.number}
                      </span>
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-foreground">{step.title}</p>
                        <p className="text-xs leading-relaxed text-muted-foreground">{step.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-xl border border-border bg-surface/50 p-5">
                <div className="flex items-start gap-3">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <div className="space-y-1.5">
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Esta geração usará <strong className="text-foreground">1 crédito</strong> apenas se for concluída com sucesso.
                    </p>
                    <p className="text-xs font-semibold text-brand">
                      Você tem {credits} {credits === 1 ? 'crédito' : 'créditos'} disponíveis.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-brand/10 bg-brand/5 p-5">
                <div className="flex items-start gap-3">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Após gerar, você verá uma análise da vaga e poderá revisar ou baixar o PDF.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-sm border-border bg-elevated p-6 shadow-2xl">
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-lg font-semibold tracking-tight">
              Gerar versão otimizada?
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
              Esta ação consome <strong>1 crédito</strong> e usará seu Perfil Base salvo para adaptar o currículo aos requisitos da vaga.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 flex items-center justify-between rounded-lg bg-white/5 p-3">
            <span className="text-xs font-medium text-muted-foreground">Seu saldo atual</span>
            <span className="text-sm font-bold text-brand">{credits} {credits === 1 ? 'crédito' : 'créditos'}</span>
          </div>

          <DialogFooter className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={() => setConfirmOpen(false)} className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Voltar
            </Button>
            <Button variant="brand" onClick={() => void confirmAndGenerate()} className="h-10 rounded-md px-6 text-xs font-bold uppercase tracking-widest shadow-lg shadow-brand/10">
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {profile ? (
        <EditResumeModal
          isOpen={editProfileOpen}
          onClose={() => setEditProfileOpen(false)}
          initialData={
            normalizeCandidateProfileMasterData(
              profile.masterData as Record<string, unknown> | undefined,
            ) as unknown as Record<string, unknown>
          }
          onSave={handleSaveProfile}
          isSaving={isSavingProfile}
          title="Editar Perfil Base"
          footerHint="As alterações do Perfil Base serão usadas nas próximas gerações."
          saveLabel="Salvar Perfil Base"
          confirmDiscardMessage="Deseja sair sem salvar as alterações do Perfil Base?"
        />
      ) : null}

      <ContextualCreditPaywall
        open={contextualPaywallOpen}
        onOpenChange={setContextualPaywallOpen}
        reason="gemini"
        credits={credits}
        creditsExpiry={creditsExpiry}
        offers={offers}
        isLoadingOffers={isBillingLoading}
        offersError={billingError}
        isProcessingPackage={isProcessingPackage}
        onBuyPackage={handleBuyFromPaywall}
      />

      <IntegratedCheckoutSheet
        open={isCheckoutOpen}
        onOpenChange={setIsCheckoutOpen}
        checkoutUrl={checkoutUrl}
        preferenceId={preferenceId}
      />
    </>
  );
}
