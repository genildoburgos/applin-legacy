'use client';

import { useEffect, useState } from 'react';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useAuthStore } from '@/store/authStore';
import { resumesService } from '@/services/resumes.service';
import ReviewModeState from '@/components/app/ReviewModeState';
import { resolveExportTemplate } from '@/components/curriculos/PaywallGuard';
import { useRouter, useSearchParams } from 'next/navigation';

// Novos componentes extraÃ­dos
import { EmptyState } from '@/components/app/EmptyState';
import { ErrorState } from '@/components/app/ErrorState';
import { GeneratingState } from '@/components/app/GeneratingState';
import { PaywallState } from '@/components/app/PaywallState';
import { ResumeListState } from '@/components/app/ResumeListState';
import { SettingsState } from '@/components/app/SettingsState';
import { NewGenerationState } from '@/components/app/NewGenerationState';
import { WelcomeModal } from '@/components/app/WelcomeModal';
import { FlowStepper } from '@/components/app/Stepper';

function hasActiveCredits(credits: number): boolean {
  return credits > 0;
}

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
  const fetchCredits = useAuthStore((s) => s.fetchCredits);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const user = useAuthStore((s) => s.user);

  const [isExporting, setIsExporting] = useState(false);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);

  // Auto-save: Dispara 5s apÃ³s a Ãºltima ediÃ§Ã£o no modal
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

  // GeraÃ§Ã£o automÃ¡tica se houver draft
  const runGeneration = async () => {
    if (fsmState === 'GENERATING' || fsmState === 'ANALYZING') return;

    try {
      setFsmState('GENERATING');
      
      // 1. Validar se tem crÃ©ditos antes de comeÃ§ar
      await fetchCredits();
      const authState = useAuthStore.getState();
      if (!hasActiveCredits(authState.credits)) {
        setFsmState('PAYWALL');
        return;
      }

      let currentResumeId = resumeId;
      let currentCandidateId = candidateId;

      const trimmedJob = jobDescription.trim();
      if (!trimmedJob) {
        setError('A descriÃ§Ã£o da vaga Ã© obrigatÃ³ria para a geraÃ§Ã£o.');
        return;
      }

      // 2. Chamar o serviÃ§o adequado
      if (file || rawText.trim()) {
        const generated = await resumesService.generateResumeFromFile({
          file: file ?? undefined,
          rawText: rawText.trim() || undefined,
          jobDescription: trimmedJob,
          targetLanguage: targetLanguage,
        });
        currentCandidateId = generated.candidateId;
        currentResumeId = generated.resumeId;
      } else if (candidateId) {
        const generated = await resumesService.generateResume({
          candidateId: candidateId,
          jobDescription: trimmedJob,
          targetLanguage: targetLanguage,
        });
        currentCandidateId = generated.candidateId;
        currentResumeId = generated.id;
      }

      if (!currentResumeId || !currentCandidateId) {
        throw new Error('NÃ£o foi possÃ­vel gerar o rascunho de currÃ­culo.');
      }

      // 3. Buscar dados finais e transicionar para modo de revisÃ£o
      const resume = await resumesService.getById(currentResumeId);
      
      // Atualizar crÃ©ditos apÃ³s o consumo na geraÃ§Ã£o
      void fetchCredits();

      setGenerationResult({
        candidateId: currentCandidateId,
        resumeId: currentResumeId,
        previewData: (resume.data ?? resume.resumeData ?? {}) as Record<string, unknown>,
      });

      setDraftFields({ inlineEdits: {} });
      setShouldResumeAfterAuth(false, null);
      persistDraft();

      // 4. Limpar o parÃ¢metro state da URL para evitar loops em refresh
      router.replace('/app', { scroll: false });

      // ForÃ§ar scroll para o topo ao terminar
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error: unknown) {
      console.error('[GenerationFlow] Error:', error);
      const message = error instanceof Error ? error.message : 'NÃ£o foi possÃ­vel gerar o currÃ­culo.';
      
      // Se for erro de crÃ©dito, usar a mensagem solicitada
      if (message.toLowerCase().includes('crÃ©dito') || message.toLowerCase().includes('credits')) {
        setError('VocÃª precisa de crÃ©ditos para gerar um currÃ­culo otimizado com IA.');
      } else {
        setError(message);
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
      const message = error instanceof Error ? error.message : 'Falha ao salvar ediÃ§Ãµes.';
      setError(message);
    } finally {
      setIsAutoSaving(false);
    }
  };

  const handleExport = async () => {
    if (!resumeId || !previewData) return;

    try {
      setIsExporting(true);
      await flushInlineEdits();
      const exportTemplate = resolveExportTemplate(selectedTemplate);

      await resumesService.generatePdf(resumeId, { templateId: exportTemplate });
      const download = await resumesService.getDownloadUrl(resumeId);
      window.open(download.url, '_blank', 'noopener,noreferrer');
      
      // Atualizar crÃ©ditos tambÃ©m apÃ³s exportar (apenas para sincronia, pois export Ã© free)
      void fetchCredits();

      // Ir para a lista de currÃ­culos apÃ³s exportar para dar uma sensaÃ§Ã£o de conclusÃ£o
      setFsmState('RESUME_LIST');
      router.replace('/app?state=RESUME_LIST', { scroll: false });
    } catch (error: unknown) {
      console.error('[ExportError]', error);
      setError('NÃ£o foi possÃ­vel exportar o PDF. Tente novamente.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleBackToList = () => {
    setFsmState('RESUME_LIST');
    router.replace('/app?state=RESUME_LIST', { scroll: false });
  };

  useEffect(() => {
    const bootstrap = async () => {
      // Prioridade 1: Query param determina estado explÃ­cito
      const stateParam = searchParams.get('state');

      if (stateParam === 'SETTINGS') {
        setFsmState('SETTINGS');
        return;
      }

      if (stateParam === 'PAYWALL') {
        setFsmState('PAYWALL');
        return;
      }

      // Se jÃ¡ estamos em REVIEW_MODE e o stateParam Ã© nulo, nÃ£o resetamos para a lista
      const currentState = useCurriculosFlowStore.getState().fsmState;
      if (!stateParam && (currentState === 'REVIEW_MODE' || currentState === 'FINAL_GEN')) {
        return;
      }

      setFsmState('BOOTSTRAPPING');

      try {
        if (!user) {
          await fetchMe();
        }
      } catch (err) {
        console.warn('SessÃ£o nÃ£o restaurada', err);
      }

      await hydrateFromStorage();

      const flowState = useCurriculosFlowStore.getState();
      const hasDraft = flowState.jobDescription.trim() && (flowState.file || flowState.rawText.trim() || flowState.candidateId);

      // Prioridade 1.1: Se clicou em "Gerar", respeita esse estado antes de qualquer fallback de histÃ³rico
      if (stateParam === 'GENERATING') {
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

      // Se tem um rascunho ativo vindo de outro lugar (ex: landing) e o estado permite geraÃ§Ã£o, inicia automaticamente
      if (hasDraft && (flowState.fsmState === 'IDLE_DRAFT' || flowState.fsmState === 'AUTH_PENDING' || flowState.fsmState === 'BOOTSTRAPPING' || flowState.fsmState === 'ANALYZING')) {
        void runGeneration();
        return;
      }

      if (stateParam === 'RESUME_LIST') {
        setFsmState('RESUME_LIST');
        return;
      }

      // Fallback: Busca histÃ³rico somente se nÃ£o houver parÃ¢metro de estado na URL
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
          setError('NÃ£o foi possÃ­vel carregar seus currÃ­culos. Tente novamente.');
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

  let content: React.ReactNode;
  switch (fsmState) {
    case 'BOOTSTRAPPING':
    case 'ANALYZING':
    case 'GENERATING':
    case 'RENDERING':
      content = <GeneratingState fsmState={fsmState} />;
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
          isExporting={isExporting}
          onExport={() => handleExport()}
          lastSavedAt={lastSavedAt}
          onBackToList={handleBackToList}
        />
      );
      break;

    case 'RESUME_LIST':
      content = <ResumeListState />;
      break;

    case 'NEW_GENERATION':
      content = <NewGenerationState />;
      break;

    case 'EMPTY_STATE':
      content = <EmptyState />;
      break;

    case 'PAYWALL':
      content = <PaywallState />;
      break;

    case 'ERROR':
      content = <ErrorState error={flowError} />;
      break;

    case 'SETTINGS':
      content = <SettingsState />;
      break;

    default:
      content = null;
      break;
  }

  const shouldShowFlowStepper = [
    'NEW_GENERATION',
    'BOOTSTRAPPING',
    'ANALYZING',
    'GENERATING',
    'RENDERING',
    'REVIEW_MODE',
    'FINAL_GEN',
    'ERROR',
  ].includes(fsmState);

  return (
    <>
      <WelcomeModal
        open={showWelcomeModal}
        nome={user?.nome}
        onContinue={handleWelcomeModalContinue}
      />
      {shouldShowFlowStepper && !showWelcomeModal && <FlowStepper />}
      {content}
    </>
  );
}

