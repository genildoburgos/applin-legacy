'use client';

import { useEffect, useState } from 'react';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useAuthStore } from '@/store/authStore';
import { resumesService } from '@/services/resumes.service';
import ResultsGallery from '@/components/curriculos/ResultsGallery';
import { resolveExportTemplate } from '@/components/curriculos/PaywallGuard';
import { useRouter, useSearchParams } from 'next/navigation';

// Novos componentes extraídos
import { EmptyState } from '@/components/app/EmptyState';
import { ErrorState } from '@/components/app/ErrorState';
import { GeneratingState } from '@/components/app/GeneratingState';
import { PaywallState } from '@/components/app/PaywallState';
import { ResumeListState } from '@/components/app/ResumeListState';
import { SettingsState } from '@/components/app/SettingsState';
import { NewGenerationState } from '@/components/app/NewGenerationState';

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
  const accountPlan = useAuthStore((s) => s.accountPlan);
  const fetchCredits = useAuthStore((s) => s.fetchCredits);

  const [isExporting, setIsExporting] = useState(false);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  // Geração automática se houver draft
  const runGeneration = async () => {
    try {
      setFsmState('GENERATING');
      
      let currentResumeId = resumeId;
      let currentCandidateId = candidateId;

      if (file || rawText.trim()) {
        const generated = await resumesService.generateResumeFromFile({
          file: file ?? undefined,
          rawText: rawText.trim() || undefined,
          jobDescription: jobDescription.trim(),
          targetLanguage: targetLanguage,
        });
        currentCandidateId = generated.candidateId;
        currentResumeId = generated.resumeId;
      } else if (candidateId) {
        const generated = await resumesService.generateResume({
          candidateId: candidateId,
          jobDescription: jobDescription.trim(),
          targetLanguage: targetLanguage,
        });
        currentCandidateId = generated.candidateId;
        currentResumeId = generated.id;
      }

      if (!currentResumeId || !currentCandidateId) {
        throw new Error('Não foi possível gerar o rascunho de currículo.');
      }

      const resume = await resumesService.getById(currentResumeId);
      setGenerationResult({
        candidateId: currentCandidateId,
        resumeId: currentResumeId,
        previewData: (resume.data ?? resume.resumeData ?? {}) as Record<string, unknown>,
      });
      setDraftFields({ inlineEdits: {} });
      setShouldResumeAfterAuth(false, null);
      persistDraft();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Falha ao gerar currículo.';
      setError(message);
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

  const handleExport = async () => {
    if (!resumeId || !previewData) return;

    try {
      setIsExporting(true);
      await flushInlineEdits();
      await fetchCredits();
      if (credits <= 0) {
        setFsmState('PAYWALL');
        return;
      }
      const exportTemplate = resolveExportTemplate(accountPlan, selectedTemplate);

      await resumesService.generatePdf(resumeId, { templateId: exportTemplate });
      const download = await resumesService.getDownloadUrl(resumeId);
      window.open(download.url, '_blank', 'noopener,noreferrer');
      setFsmState('FINAL_GEN');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Falha ao exportar PDF.';
      setError(message);
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    const bootstrap = async () => {
      // Prioridade 1: Query param determina estado explícito
      const stateParam = searchParams.get('state');
      
      if (stateParam === 'SETTINGS') {
        setFsmState('SETTINGS');
        return;
      }
      
      if (stateParam === 'PAYWALL') {
        setFsmState('PAYWALL');
        return;
      }

      setFsmState('BOOTSTRAPPING');
      await hydrateFromStorage();
      
      const flowState = useCurriculosFlowStore.getState();
      const hasDraft = flowState.jobDescription.trim() && (flowState.file || flowState.rawText.trim() || flowState.candidateId);

      // Prioridade 1.1: Se clicou em "Gerar", respeita esse estado antes de qualquer fallback de histórico
      if (stateParam === 'GENERATING') {
        if (hasDraft && (flowState.fsmState === 'IDLE_DRAFT' || flowState.fsmState === 'AUTH_PENDING' || flowState.fsmState === 'BOOTSTRAPPING' || flowState.fsmState === 'ANALYZING')) {
          void runGeneration();
        } else {
          setFsmState('NEW_GENERATION');
        }
        return;
      }

      // Se tem um rascunho ativo vindo de outro lugar (ex: landing) e o estado permite geração, inicia automaticamente
      if (hasDraft && (flowState.fsmState === 'IDLE_DRAFT' || flowState.fsmState === 'AUTH_PENDING' || flowState.fsmState === 'BOOTSTRAPPING' || flowState.fsmState === 'ANALYZING')) {
        void runGeneration();
        return;
      } 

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
          setFsmState('EMPTY_STATE');
        }
      }
    };

    bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, router]);

  // Dashboard rendering based on state
  switch (fsmState) {
    case 'BOOTSTRAPPING':
    case 'ANALYZING':
    case 'GENERATING':
    case 'RENDERING':
      return <GeneratingState fsmState={fsmState} />;

    case 'REVIEW_MODE':
    case 'FINAL_GEN':
      return (
        <ResultsGallery
          isReady={true}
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
          lastSavedAt={lastSavedAt}
          credits={credits}
          accountPlan={accountPlan}
          isExporting={isExporting}
          onExport={() => handleExport()}
        />
      );

    case 'RESUME_LIST':
      return <ResumeListState />;

    case 'NEW_GENERATION':
      return <NewGenerationState />;

    case 'EMPTY_STATE':
      return <EmptyState />;

    case 'PAYWALL':
      return <PaywallState />;

    case 'ERROR':
      return <ErrorState error={flowError} />;

    case 'SETTINGS':
      return <SettingsState />;

    default:
      return null;
  }
}
