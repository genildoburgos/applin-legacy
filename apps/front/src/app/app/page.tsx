'use client';

import { useEffect, useRef, useState } from 'react';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useAuthStore } from '@/store/authStore';
import { resumesService } from '@/services/resumes.service';
import ReviewModeState from '@/components/app/ReviewModeState';
import {
  canExportTemplateForUser,
  canUsePremiumTemplates,
  resolveExportTemplate,
} from '@/components/curriculos/PaywallGuard';
import { useRouter, useSearchParams } from 'next/navigation';

// Novos componentes extraídos
import { EmptyState } from '@/components/app/EmptyState';
import { ErrorState } from '@/components/app/ErrorState';
import { GeneratingState } from '@/components/app/GeneratingState';
import { PaywallState } from '@/components/app/PaywallState';
import { ResumeListState } from '@/components/app/ResumeListState';
import { SettingsState } from '@/components/app/SettingsState';
import { NewGenerationState } from '@/components/app/NewGenerationState';
import { WelcomeModal } from '@/components/app/WelcomeModal';
import { FlowStepper } from '@/components/app/Stepper';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { mapApiErrorToUi } from '@/lib/apiError';
import { trackEvent } from '@/lib/analytics';
import {
  MAX_JOB_DESCRIPTION_LENGTH,
  normalizeJobDescription,
} from '@/lib/jobDescription';
import { toast } from '@/store/toastStore';

function hasActiveCredits(credits: number): boolean {
  return credits > 0;
}

type FeatureLockReason = 'language' | 'template';

export default function AppPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fsmState = useCurriculosFlowStore((s) => s.fsmState);
  const setFsmState = useCurriculosFlowStore((s) => s.setFsmState);
  const hydrateFromStorage = useCurriculosFlowStore((s) => s.hydrateFromStorage);
  const jobDescription = useCurriculosFlowStore((s) => s.jobDescription);
  const file = useCurriculosFlowStore((s) => s.file);
  const rawText = useCurriculosFlowStore((s) => s.rawText);
  const candidateId = useCurriculosFlowStore((s) => s.candidateId);
  const resumeId = useCurriculosFlowStore((s) => s.resumeId);
  const targetLanguage = useCurriculosFlowStore((s) => s.targetLanguage);
  const previewData = useCurriculosFlowStore((s) => s.previewData);
  const setGenerationResult = useCurriculosFlowStore((s) => s.setGenerationResult);
  const setDraftFields = useCurriculosFlowStore((s) => s.setDraftFields);
  const setShouldResumeAfterAuth = useCurriculosFlowStore((s) => s.setShouldResumeAfterAuth);
  const persistDraft = useCurriculosFlowStore((s) => s.persistDraft);
  const inlineEdits = useCurriculosFlowStore((s) => s.inlineEdits);
  const selectedTemplate = useCurriculosFlowStore((s) => s.selectedTemplate);
  const flowError = useCurriculosFlowStore((s) => s.error);
  const setError = useCurriculosFlowStore((s) => s.setError);

  const credits = useAuthStore((s) => s.credits);
  const isPaidUser = useAuthStore((s) => s.isPaidUser);
  const fetchCredits = useAuthStore((s) => s.fetchCredits);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const user = useAuthStore((s) => s.user);

  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [exportExpiresAt, setExportExpiresAt] = useState<string | null>(null);
  const [isPreparingExport, setIsPreparingExport] = useState(false);
  const [isCopyingLink, setIsCopyingLink] = useState(false);

  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [featureLockReason, setFeatureLockReason] = useState<FeatureLockReason | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [lastErrorRetryAction, setLastErrorRetryAction] = useState<'generation' | 'export' | 'list' | 'none'>('none');
  const generationAbortRef = useRef<AbortController | null>(null);

  // Limpa URL de exportação quando o currículo muda para evitar baixar arquivo errado
  useEffect(() => {
    setDownloadUrl(null);
    setShareUrl(null);
    setExportExpiresAt(null);
  }, [resumeId]);

  // Auto-save: Dispara 5s após a última edição no modal
  useEffect(() => {
    if (Object.keys(inlineEdits).length === 0 || !resumeId) return;

    const timer = setTimeout(() => {
      void flushInlineEdits();
    }, 5000);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inlineEdits, resumeId]);

  useEffect(() => {
    if (!user || user.isEmailConfirmed === false) return;

    const key = `applin_welcome_seen_${user.id}`;
    const alreadySeen = window.localStorage.getItem(key) === '1';

    if (!alreadySeen) {
      setShowWelcomeModal(true);
    }
  }, [user]);

  useEffect(() => {
    return () => {
      generationAbortRef.current?.abort();
      generationAbortRef.current = null;
    };
  }, []);

  const isRequestCanceled = (error: unknown): boolean => {
    if (!error || typeof error !== 'object') return false;
    const maybe = error as { name?: string; code?: string };
    return maybe.name === 'CanceledError' || maybe.code === 'ERR_CANCELED';
  };

  const handleCancelGeneration = () => {
    generationAbortRef.current?.abort();
    generationAbortRef.current = null;
    setError(null);
    setFsmState('NEW_GENERATION');
  };

  const openFeatureLockModal = (reason: FeatureLockReason) => {
    setFeatureLockReason(reason);
  };

  const requestGeneration = async () => {
    if (fsmState === 'GENERATING' || fsmState === 'ANALYZING') return;

    await fetchCredits();
    const authState = useAuthStore.getState();
    if (!hasActiveCredits(authState.credits)) {
      setFsmState('PAYWALL');
      return;
    }
    if (!canUsePremiumTemplates(authState.isPaidUser) && targetLanguage !== 'pt') {
      setFsmState('NEW_GENERATION');
      openFeatureLockModal('language');
      return;
    }

    const trimmedJob = jobDescription.trim();
    if (!trimmedJob) {
      setError('A descrição da vaga é obrigatória para a geração.');
      return;
    }

    const normalizedJobDescription = normalizeJobDescription(trimmedJob);
    const safeJobDescription = normalizedJobDescription.slice(0, MAX_JOB_DESCRIPTION_LENGTH);

    setShowConfirmModal(true);
  };

  // Geração controlada pela FSM
  const runGeneration = async () => {
    setShowConfirmModal(false);
    if (fsmState === 'GENERATING' || fsmState === 'ANALYZING') return;
    generationAbortRef.current?.abort();
    const controller = new AbortController();
    generationAbortRef.current = controller;

    try {
      setFsmState('GENERATING');
      
      // 1. Validar se tem créditos antes de começar
      await fetchCredits();
      const authState = useAuthStore.getState();
      if (!hasActiveCredits(authState.credits)) {
        setFsmState('PAYWALL');
        return;
      }
      if (!canUsePremiumTemplates(authState.isPaidUser) && targetLanguage !== 'pt') {
        setFsmState('NEW_GENERATION');
        openFeatureLockModal('language');
        return;
      }

      let currentResumeId = resumeId;
      let currentCandidateId = candidateId;

      const trimmedJob = jobDescription.trim();
      if (!trimmedJob) {
        setError('A descrição da vaga é obrigatória para a geração.');
        return;
      }

      const normalizedJobDescription = normalizeJobDescription(trimmedJob);
      if (normalizedJobDescription !== trimmedJob) {
        trackEvent('job_description_normalizada', {
          beforeLength: trimmedJob.length,
          afterLength: normalizedJobDescription.length,
        });
      }

      const safeJobDescription = normalizedJobDescription.slice(0, MAX_JOB_DESCRIPTION_LENGTH);
      if (safeJobDescription.length !== normalizedJobDescription.length) {
        trackEvent('job_description_excedeu_limite', {
          attemptedLength: normalizedJobDescription.length,
          limit: MAX_JOB_DESCRIPTION_LENGTH,
          stage: 'before_submit',
        });
      }

      // 2. Chamar o serviço adequado
      if (file || rawText.trim()) {
        const generated = await resumesService.generateResumeFromFile({
          file: file ?? undefined,
          rawText: rawText.trim() || undefined,
          jobDescription: safeJobDescription,
          targetLanguage: targetLanguage,
        }, { signal: controller.signal });
        currentCandidateId = generated.candidateId;
        currentResumeId = generated.resumeId;
      } else if (candidateId) {
        const generated = await resumesService.generateResume({
          candidateId: candidateId,
          jobDescription: safeJobDescription,
          targetLanguage: targetLanguage,
        }, { signal: controller.signal });
        currentCandidateId = generated.candidateId;
        currentResumeId = generated.id;
      }

      if (!currentResumeId || !currentCandidateId) {
        throw new Error('Não foi possível gerar o rascunho de currículo.');
      }

      // 3. Buscar dados finais e transicionar para modo de revisão
      const resume = await resumesService.getById(currentResumeId);
      
      // Atualizar créditos após o consumo na geração
      void fetchCredits();

      setGenerationResult({
        candidateId: currentCandidateId,
        resumeId: currentResumeId,
        previewData: (resume.data ?? resume.resumeData ?? {}) as Record<string, unknown>,
      });

      setDraftFields({ inlineEdits: {} });
      setShouldResumeAfterAuth(false, null);
      persistDraft();

      // 4. Limpar o parâmetro state da URL para evitar loops em refresh
      router.replace('/app', { scroll: false });

      // Forçar scroll para o topo ao terminar
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error: unknown) {
      if (isRequestCanceled(error)) {
        return;
      }
      console.error('[GenerationFlow] Error:', error);
      const uiError = mapApiErrorToUi(error, 'generation');
      setLastErrorRetryAction(uiError.retryAction);
      setError(uiError.message);
    } finally {
      if (generationAbortRef.current === controller) {
        generationAbortRef.current = null;
      }
    }
  };

  const handleApplyEdits = (updates: Record<string, unknown>) => {
    const base = (previewData ?? {}) as Record<string, unknown>;
    const next = { ...base, ...updates };
    setDraftFields({
      previewData: next,
      inlineEdits: { ...inlineEdits, ...updates },
    });
    persistDraft();
  };

  const flushInlineEdits = async () => {
    if (!resumeId || !previewData) return;
    if (Object.keys(inlineEdits).length === 0) return;

    setIsAutoSaving(true);
    try {
      const updated = await resumesService.updateResume(resumeId, {
        data: previewData!,
      });
      setDraftFields({
        previewData: (updated.data ?? updated.resumeData ?? previewData) as Record<string, unknown>,
        inlineEdits: {},
      });
      persistDraft();
      setLastSavedAt(new Date().toISOString());
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Falha ao salvar edições.';
      setError(message);
    } finally {
      setIsAutoSaving(false);
    }
  };

  const handlePrepareExportLink = async () => {
    if (!resumeId || !previewData) return;

    try {
      setIsPreparingExport(true);
      await flushInlineEdits();
      await fetchCredits();
      const authState = useAuthStore.getState();

      if (!canExportTemplateForUser(selectedTemplate, authState.isPaidUser)) {
        openFeatureLockModal('template');
        return;
      }

      const exportTemplate = resolveExportTemplate(selectedTemplate, authState.isPaidUser);

      await resumesService.generatePdf(resumeId, { templateId: exportTemplate });
      const [download, share] = await Promise.all([
        resumesService.getDownloadUrl(resumeId, { disposition: 'attachment' }),
        resumesService.getDownloadUrl(resumeId, { disposition: 'inline' }),
      ]);

      setDownloadUrl(download.url);
      setShareUrl(share.url);
      trackEvent('download_url_gerada', {
        resumeId,
        hasDownloadUrl: Boolean(download.url),
        hasShareUrl: Boolean(share.url),
      });
      // Calcula expiração em 15 minutos (900000ms)
      const expiresAt = new Date(Date.now() + 900000).toISOString();
      setExportExpiresAt(expiresAt);
      
      void fetchCredits();
    } catch (error: unknown) {
      console.error('[ExportError]', error);
      const uiError = mapApiErrorToUi(error, 'export');
      trackEvent('download_falhou', {
        stage: 'geracao_url_download',
        resumeId,
        message: uiError.message,
      });
      setError(uiError.message);
    } finally {
      setIsPreparingExport(false);
    }
  };

  const handleExport = async () => {
    if (!canExportTemplateForUser(selectedTemplate, isPaidUser)) {
      openFeatureLockModal('template');
      return;
    }

    setExportModalOpen(true);
    
    // Se já tiver uma URL válida, não precisa gerar de novo
    const isUrlValid = downloadUrl && shareUrl && exportExpiresAt && new Date(exportExpiresAt).getTime() > Date.now();
    if (!isUrlValid) {
      await handlePrepareExportLink();
    }
  };

  const handleDownload = () => {
    trackEvent('clicou_baixar_pdf', {
      resumeId,
      hasDownloadUrl: Boolean(downloadUrl),
    });

    if (!downloadUrl) {
      trackEvent('download_falhou', {
        stage: 'download_click_sem_url',
        resumeId,
      });
      return;
    }

    try {
      const link = document.createElement('a');
      link.href = downloadUrl;
      // O nome do arquivo será definido pelo header Content-Disposition do S3
      link.setAttribute('download', '');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      trackEvent('download_concluido', {
        stage: 'download_disparado_no_navegador',
        resumeId,
      });
    } catch (error: unknown) {
      trackEvent('download_falhou', {
        stage: 'download_click_exception',
        resumeId,
        message: error instanceof Error ? error.message : 'unknown_error',
      });
    }
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;

    try {
      setIsCopyingLink(true);
      await navigator.clipboard.writeText(shareUrl);
    } catch (error: unknown) {
      const uiError = mapApiErrorToUi(error, 'export');
      setError(uiError.message);
    } finally {
      setIsCopyingLink(false);
    }
  };

  const handleBackToList = () => {
    setFsmState('RESUME_LIST');
    router.replace('/app?state=RESUME_LIST', { scroll: false });
  };

  useEffect(() => {
    const bootstrap = async () => {
      // Prioridade 1: Query param determina estado explícito
      const stateParam = searchParams.get('state');
      const actionParam = searchParams.get('action');
      const paymentStatus = searchParams.get('payment_status');

      if (paymentStatus) {
        if (paymentStatus === 'success') {
          toast.info('Validando pagamento. Seus créditos serão liberados em instantes.');
          await fetchCredits();
        } else if (paymentStatus === 'pending') {
          toast.info('Pagamento pendente. Assim que aprovado, os créditos serão liberados.');
        } else if (paymentStatus === 'failure') {
          toast.error('Pagamento não concluído. Tente novamente.');
        }
        
        // Remove payment_status from URL to prevent re-triggering toasts on reload
        const newParams = new URLSearchParams(window.location.search);
        newParams.delete('payment_status');
        const queryStr = newParams.toString();
        router.replace(`/app${queryStr ? `?${queryStr}` : ''}`, { scroll: false });
      }

      if (stateParam === 'SETTINGS') {
        setFsmState('SETTINGS');
        return;
      }

      if (stateParam === 'PAYWALL') {
        setFsmState('PAYWALL');
        return;
      }

      // Se já estamos em REVIEW_MODE e o stateParam é nulo, não resetamos para a lista
      const currentState = useCurriculosFlowStore.getState().fsmState;
      if (!stateParam && (currentState === 'REVIEW_MODE' || currentState === 'FINAL_GEN')) {
        return;
      }

      setFsmState('BOOTSTRAPPING');

      try {
        if (!user) {
          await fetchMe();
        }
        if (useAuthStore.getState().user) {
          await fetchCredits();
        }
      } catch (err) {
        console.warn('Sessão não restaurada', err);
      }

      await hydrateFromStorage();

      const flowState = useCurriculosFlowStore.getState();
      const hasDraft = flowState.jobDescription.trim() && (flowState.file || flowState.rawText.trim() || flowState.candidateId);

      // Gatilho explícito de geração separado do estado da tela.
      // `action=generate` existe apenas como fallback de compatibilidade (links externos/legados).
      // O caminho padrão deve chamar `runGeneration()` diretamente via callback (onGenerate).
      if (actionParam === 'generate') {
        // Limpa o action=generate da URL imediatamente para evitar loop de re-renders
        const newParams = new URLSearchParams(window.location.search);
        newParams.delete('action');
        router.replace(`/app?${newParams.toString()}`, { scroll: false });

        const canGenerate = hasDraft && (
          flowState.fsmState === 'IDLE_DRAFT' ||
          flowState.fsmState === 'AUTH_PENDING' ||
          flowState.fsmState === 'BOOTSTRAPPING' ||
          flowState.fsmState === 'ANALYZING' ||
          flowState.fsmState === 'REVIEW_MODE' ||
          flowState.fsmState === 'FINAL_GEN' ||
          flowState.fsmState === 'NEW_GENERATION'
        );

        if (canGenerate) {
          void runGeneration();
        } else {
          setFsmState('NEW_GENERATION');
        }
        return;
      }

      if (stateParam === 'NEW_GENERATION') {
        setFsmState('NEW_GENERATION');
        return;
      }

      // Possível necessidade futura:
      // se o produto voltar a suportar "draft antes de auth" e retomada automática pós-login,
      // implementar regra explícita no store/FSM (ex.: shouldResumeAfterAuth + guards),
      // nunca por parâmetro de URL para evitar loops e corrida de navegação.

      if (stateParam === 'RESUME_LIST') {
        setFsmState('RESUME_LIST');
        return;
      }

      // Fallback: Busca histórico somente se não houver parâmetro de estado na URL
      if (!stateParam) {
        try {
          const list = await resumesService.listResumes();
          if (list.length > 0) {
            setFsmState('RESUME_LIST');
          } else {
            setFsmState('EMPTY_STATE');
          }
        } catch (error) {
          console.error('Failed to fetch resumes', error);
          const uiError = mapApiErrorToUi(error, 'list');
          setLastErrorRetryAction(uiError.retryAction);
          setError(uiError.message);
        }
      }
    };

    bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, router]);

  const handleWelcomeModalContinue = (dontShowAgain: boolean) => {
    if (user && dontShowAgain) {
      window.localStorage.setItem(`applin_welcome_seen_${user.id}`, '1');
    }
    setShowWelcomeModal(false);
  };

  const handleGoToPlansFromModal = () => {
    setFeatureLockReason(null);
    setFsmState('PAYWALL');
    router.replace('/app?state=PAYWALL', { scroll: false });
  };

  let content: React.ReactNode;
  switch (fsmState) {
    case 'BOOTSTRAPPING':
    case 'ANALYZING':
    case 'GENERATING':
    case 'RENDERING':
      content = <GeneratingState fsmState={fsmState} onCancel={handleCancelGeneration} />;
      break;

    case 'REVIEW_MODE':
    case 'FINAL_GEN':
    case 'RESUME_PREVIEW':
      content = (
        <ReviewModeState
          resumeId={resumeId}
          previewData={previewData}
          selectedTemplate={selectedTemplate}
          onTemplateChange={(template) => {
            setDraftFields({ selectedTemplate: template });
            persistDraft();
          }}
          onApplyEdits={handleApplyEdits}
          isSaving={isAutoSaving}
          hasUnsavedEdits={Object.keys(inlineEdits).length > 0}
          credits={credits}
          isPaidUser={isPaidUser}
          isExporting={isPreparingExport}
          onExport={() => handleExport()}
          lastSavedAt={lastSavedAt}
          onBackToList={handleBackToList}
          exportModalOpen={exportModalOpen}
          setExportModalOpen={setExportModalOpen}
          shareUrl={shareUrl}
          exportExpiresAt={exportExpiresAt}
          isCopyingLink={isCopyingLink}
          onDownload={handleDownload}
          onCopyLink={() => void handleCopyLink()}
          onRegenerate={handlePrepareExportLink}
        />
      );
      break;

    case 'RESUME_LIST':
      content = <ResumeListState />;
      break;

    case 'NEW_GENERATION':
      content = <NewGenerationState onGenerate={() => void requestGeneration()} />;
      break;

    case 'EMPTY_STATE':
      content = <EmptyState />;
      break;

    case 'PAYWALL':
      content = <PaywallState />;
      break;

    case 'ERROR':
      content = (
        <ErrorState
          error={flowError}
          onRetry={() => {
            if (lastErrorRetryAction === 'generation') {
              void runGeneration();
              return;
            }
            if (lastErrorRetryAction === 'export') {
              void handleExport();
              return;
            }
            setFsmState('BOOTSTRAPPING');
            router.push('/app?state=RESUME_LIST');
          }}
        />
      );
      break;

    case 'SETTINGS':
      content = <SettingsState />;
      break;

    default:
      content = null;
      break;
  }

  return (
    <>
      <WelcomeModal
        open={showWelcomeModal}
        nome={user?.nome}
        onContinue={handleWelcomeModalContinue}
      />
      <FeatureLockModal
        reason={featureLockReason}
        onClose={() => setFeatureLockReason(null)}
        onGoToPlans={handleGoToPlansFromModal}
      />
      <ConfirmGenerationModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={() => void runGeneration()}
        isPaidUser={isPaidUser}
      />
      {/* {shouldShowFlowStepper && !showWelcomeModal && <FlowStepper />} */}
      {content}
    </>
  );
}

function ConfirmGenerationModal({
  isOpen,
  onClose,
  onConfirm,
  isPaidUser,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isPaidUser: boolean | null;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Confirmar geração</DialogTitle>
          <DialogDescription>
            {isPaidUser === false ? (
              <span>A geração deste currículo consumirá <strong>1 crédito gratuito</strong> do seu saldo promocional. Deseja continuar?</span>
            ) : (
              <span>A geração deste currículo consumirá <strong>1 crédito</strong> do seu saldo. Deseja continuar?</span>
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="brand" onClick={onConfirm}>
            Gerar Currículo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function FeatureLockModal({
  reason,
  onClose,
  onGoToPlans,
}: {
  reason: FeatureLockReason | null;
  onClose: () => void;
  onGoToPlans: () => void;
}) {
  const isOpen = reason !== null;
  const isLanguageLock = reason === 'language';

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isLanguageLock ? 'Idioma premium bloqueado no plano free' : 'Modelo premium bloqueado no plano free'}
          </DialogTitle>
          <DialogDescription>
            {isLanguageLock
              ? 'No plano free, a geração está disponível apenas em português. Com créditos pagos, você libera inglês e espanhol.'
              : 'No plano free, a exportação em PDF é liberada apenas no modelo Harvard. Com créditos pagos, você desbloqueia todos os modelos do MVP.'}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Continuar no fluxo
          </Button>
          <Button variant="brand" onClick={onGoToPlans}>
            Ver planos e desbloquear
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
