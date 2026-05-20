'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, X } from 'lucide-react';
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
  const [hideIncompleteWarning, setHideIncompleteWarning] = useState(false);
  const [dismissedProfileError, setDismissedProfileError] = useState<string | null>(null);
  const [dismissedFlowError, setDismissedFlowError] = useState<string | null>(null);

  const hasProfile = Boolean(profile?.id);
  const isGenerating = GENERATION_STATES.has(flow.fsmState);
  const profileUpdatedAtLabel = profile?.updatedAt
    ? new Date(profile.updatedAt).toLocaleString('pt-BR')
    : 'não informado';
  const profileIncomplete = isCandidateProfileIncomplete(
    (profile?.masterData as Record<string, unknown> | undefined) ?? undefined,
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHideIncompleteWarning(false);
  }, [profile?.updatedAt]);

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
        router.replace(`/app/resumes/${resumeId}?generated=1`);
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

        <div className="space-y-6">
            <div className="rounded-2xl border border-border/70 bg-surface/40 p-4">
              {isLoadingProfile ? (
                <p className="text-sm text-muted-foreground">Carregando seu Perfil Base...</p>
              ) : hasProfile ? (
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="space-y-1.5">
                    <p className="text-sm font-semibold text-foreground">Usaremos seu Perfil Base para esta geração.</p>
                    <p className="text-xs text-muted-foreground">
                      Você pode revisar ou atualizar antes de gerar.
                    </p>
                    <div className="inline-flex items-center rounded-full border border-border/60 bg-background/70 px-2.5 py-1 text-[11px] text-muted-foreground">
                      Última atualização: {profileUpdatedAtLabel}
                    </div>
                  </div>
                  <div className="flex w-full flex-col gap-2 sm:flex-row md:w-auto md:justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full sm:w-auto"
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
                      className="w-full sm:w-auto"
                      onClick={() => router.push('/app/account?tab=perfil-base')}
                    >
                      Gerenciar em Conta
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="space-y-1.5">
                    <p className="text-sm font-semibold text-foreground">
                      Crie seu Perfil Base para gerar sem reenviar currículo toda vez.
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Depois de salvar seu Perfil Base, você volta aqui e gera apenas colando a vaga.
                    </p>
                  </div>
                  <Button
                    variant="brand"
                    size="sm"
                    className="w-full sm:w-auto md:shrink-0"
                    onClick={() => router.push('/app/account?tab=perfil-base')}
                  >
                    Criar Perfil Base agora
                  </Button>
                </div>
              )}
            </div>

            {hasProfile && profileIncomplete && !hideIncompleteWarning ? (
              <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3">
                <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
                  Seu Perfil Base parece incompleto. Recomendamos revisar antes de gerar para melhorar o resultado.
                </p>
                <button
                  type="button"
                  className="shrink-0 rounded-sm text-amber-700/70 transition hover:text-amber-700 dark:text-amber-300/80 dark:hover:text-amber-300"
                  onClick={() => setHideIncompleteWarning(true)}
                  aria-label="Fechar aviso de perfil incompleto"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : null}

            {profileError && dismissedProfileError !== profileError ? (
              <div className="flex items-start justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-3">
                <p className="text-xs font-medium text-destructive">{profileError}</p>
                <button
                  type="button"
                  className="shrink-0 rounded-sm text-destructive/70 transition hover:text-destructive"
                  onClick={() => setDismissedProfileError(profileError)}
                  aria-label="Fechar aviso de erro do perfil"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : null}

            {profileSuccessMessage ? (
              <div className="flex items-start justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{profileSuccessMessage}</p>
                <button
                  type="button"
                  className="shrink-0 rounded-sm text-emerald-700/70 transition hover:text-emerald-700 dark:text-emerald-300/80 dark:hover:text-emerald-300"
                  onClick={() => setProfileSuccessMessage(null)}
                  aria-label="Fechar aviso de sucesso"
                >
                  <X className="h-4 w-4" />
                </button>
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

            {flow.error && dismissedFlowError !== flow.error ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center justify-between gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 animate-pulse rounded-full bg-destructive" />
                  <p className="text-sm font-bold text-destructive">{flow.error}</p>
                </div>
                <button
                  type="button"
                  className="shrink-0 rounded-sm text-destructive/70 transition hover:text-destructive"
                  onClick={() => {
                    setDismissedFlowError(flow.error);
                    flow.setError(null);
                  }}
                  aria-label="Fechar aviso de erro"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            ) : null}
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

