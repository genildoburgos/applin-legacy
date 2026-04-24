'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Header from '@/components/layout/Header';
import ComoFuncionaSection from '@/components/landing/ComoFuncionaSection';
import AIEngineSection from '@/components/landing/AIEngineSection';
import Testimonials from '@/components/landing/Testimonials';
import ModelosSection from '@/components/landing/ModelosSection';
import PrecosSection from '@/components/landing/PrecosSection';
import FaqSection from '@/components/landing/FaqSection';
import CtaFinalSection from '@/components/landing/CtaFinalSection';
import Footer from '@/components/layout/Footer';
import SyncHeroForm from '@/components/curriculos/SyncHeroForm';
import ProcessLogAnimation from '@/components/curriculos/ProcessLogAnimation';
import AuthInterruptionModal from '@/components/curriculos/AuthInterruptionModal';
import ResumePreviewCanvas from '@/components/curriculos/ResumePreviewCanvas';
import PaywallGuard, { resolveExportTemplate } from '@/components/curriculos/PaywallGuard';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useAuthStore } from '@/store/authStore';
import { resumesService } from '@/services/resumes.service';
import { buildDraftFileMeta } from '@/lib/draftStorage';

type FlowState = ReturnType<typeof useCurriculosFlowStore.getState>;

export default function CurriculosPage() {
  const flow = useCurriculosFlowStore();
  const auth = useAuthStore();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const savePromiseRef = useRef<Promise<void> | null>(null);

  const canSubmit = useMemo(() => {
    const hasDocument = Boolean(flow.file) || flow.rawText.trim().length > 0;
    return Boolean(flow.jobDescription.trim()) && hasDocument;
  }, [flow.file, flow.rawText, flow.jobDescription]);

  const runGeneration = async () => {
    try {
      flow.setFsmState('RECOVERY_SYNC');
      flow.persistDraft();
      let candidateId = flow.candidateId;
      let resumeId = flow.resumeId;

      if (flow.file || flow.rawText.trim()) {
        const generated = await resumesService.generateResumeFromFile({
          file: flow.file ?? undefined,
          rawText: flow.rawText.trim() || undefined,
          jobDescription: flow.jobDescription.trim(),
          targetLanguage: flow.targetLanguage,
        });
        candidateId = generated.candidateId;
        resumeId = generated.resumeId;
      } else if (flow.candidateId) {
        const generated = await resumesService.generateResume({
          candidateId: flow.candidateId,
          jobDescription: flow.jobDescription.trim(),
          targetLanguage: flow.targetLanguage,
        });
        candidateId = generated.candidateId;
        resumeId = generated.id;
      }

      if (!resumeId || !candidateId) {
        throw new Error('Não foi possível gerar o rascunho de currículo.');
      }

      const resume = await resumesService.getById(resumeId);
      flow.setGenerationResult({
        candidateId,
        resumeId,
        previewData: (resume.data ?? resume.resumeData ?? {}) as Record<string, unknown>,
      });
      flow.setDraftFields({ inlineEdits: {} });
      flow.setShouldResumeAfterAuth(false, null);
      flow.persistDraft();
    } catch (error: unknown) {
      flow.setError(error instanceof Error ? error.message : 'Falha ao sincronizar currículo.');
    }
  };

  const startFlow = async () => {
    if (!canSubmit) {
      flow.setError('Preencha a vaga e envie um currículo (arquivo ou texto).');
      return;
    }

    flow.setError(null);
    flow.setFsmState('ANALYZING');
    flow.persistDraft();

    await new Promise((resolve) => {
      window.setTimeout(resolve, 1200);
    });

    if (!auth.user) {
      flow.setFsmState('AUTH_PENDING');
      flow.setShouldResumeAfterAuth(true, null);
      flow.persistDraft();
      setIsAuthModalOpen(true);
      return;
    }

    await runGeneration();
  };

  const handleFileChange = async (file: File | null) => {
    if (!file) {
      flow.setFileState(null, null);
      flow.persistDraft();
      return;
    }
    const meta = await buildDraftFileMeta(flow.draftId, file);
    flow.setFileState(file, meta);
    flow.setDraftFields({ sourceMode: 'file' });
    flow.persistDraft();
  };

  const handleEmailLogin = async (email: string, senha: string) => {
    await auth.login({ email, senha });
    flow.setShouldResumeAfterAuth(true, 'email');
    flow.persistDraft();
    await runGeneration();
  };

  const handleApplyEdits = (updates: Record<string, unknown>) => {
    const base = (flow.previewData ?? {}) as Record<string, unknown>;
    const next = { ...base, ...updates };
    flow.setDraftFields({
      previewData: next,
      inlineEdits: { ...flow.inlineEdits, ...updates },
    });
    flow.persistDraft();
  };

  const flushInlineEdits = async () => {
    if (!flow.resumeId || !flow.previewData) return;
    if (Object.keys(flow.inlineEdits).length === 0) return;

    if (savePromiseRef.current) {
      await savePromiseRef.current;
      return;
    }

    setIsAutoSaving(true);
    const pending = (async () => {
      try {
        const updated = await resumesService.updateResume(flow.resumeId!, {
          data: flow.previewData!,
        });
        flow.setDraftFields({
          previewData: (updated.data ?? updated.resumeData ?? flow.previewData) as Record<string, unknown>,
          inlineEdits: {},
        });
        flow.persistDraft();
        setLastSavedAt(new Date().toISOString());
      } catch (error: unknown) {
        flow.setError(error instanceof Error ? error.message : 'Falha ao salvar edições.');
      } finally {
        setIsAutoSaving(false);
      }
    })();
    savePromiseRef.current = pending;
    await pending;
    savePromiseRef.current = null;
  };

  const handleExport = async () => {
    if (!flow.resumeId || !flow.previewData) return;

    try {
      setIsExporting(true);
      await flushInlineEdits();
      await auth.fetchCredits();
      const latest = useAuthStore.getState();
      if (latest.credits <= 0) return;
      const exportTemplate = resolveExportTemplate(latest.accountPlan, flow.selectedTemplate);

      await resumesService.generatePdf(flow.resumeId, { templateId: exportTemplate });
      const download = await resumesService.getDownloadUrl(flow.resumeId);
      window.open(download.url, '_blank', 'noopener,noreferrer');
      flow.setFsmState('FINAL_GEN');
    } catch (error: unknown) {
      flow.setError(error instanceof Error ? error.message : 'Falha ao exportar PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    void flow.hydrateFromStorage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!flow.isHydrated || !auth.user || !flow.shouldResumeAfterAuth) return;
    if (flow.fsmState === 'AUTH_PENDING' || flow.fsmState === 'ANALYZING') {
      void runGeneration();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flow.isHydrated, auth.user, flow.shouldResumeAfterAuth]);

  useEffect(() => {
    if (flow.fsmState !== 'REVIEW_MODE') return;
    if (!flow.resumeId) return;
    if (Object.keys(flow.inlineEdits).length === 0) return;
    const timer = window.setTimeout(() => {
      void flushInlineEdits();
    }, 1200);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flow.inlineEdits, flow.fsmState, flow.resumeId, flow.previewData]);

  const previewData = flow.previewData as FlowState['previewData'];

  return (
    <main className="flex min-h-screen flex-col bg-[#0A0F14] font-sans text-white">
      <Header variant="cv" />

      <section className="mx-auto mt-28 w-full max-w-7xl px-6 pb-10">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-4">
            <SyncHeroForm
              jobDescription={flow.jobDescription}
              rawText={flow.rawText}
              targetLanguage={flow.targetLanguage}
              fileName={flow.sourceFileMeta?.name ?? null}
              onJobDescriptionChange={(value) => {
                flow.setDraftFields({ jobDescription: value });
                flow.persistDraft();
              }}
              onRawTextChange={(value) => {
                flow.setDraftFields({ rawText: value, sourceMode: value ? 'rawText' : flow.sourceMode });
                flow.persistDraft();
              }}
              onLanguageChange={(value) => {
                flow.setDraftFields({ targetLanguage: value });
                flow.persistDraft();
              }}
              onFileChange={handleFileChange}
              onSubmit={() => void startFlow()}
              isSubmitting={flow.fsmState === 'ANALYZING' || flow.fsmState === 'RECOVERY_SYNC'}
            />

            <ProcessLogAnimation state={flow.fsmState} />

            <PaywallGuard
              credits={auth.credits}
              accountPlan={auth.accountPlan}
              selectedTemplate={flow.selectedTemplate}
            />

            {flow.error ? (
              <p className="rounded-sm border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-300">
                {flow.error}
              </p>
            ) : null}
          </div>

          <div className="space-y-4">
            <ResumePreviewCanvas
              resumeId={flow.resumeId}
              resumeData={previewData}
              selectedTemplate={flow.selectedTemplate}
              onTemplateChange={(template) => {
                flow.setDraftFields({ selectedTemplate: template });
                flow.persistDraft();
              }}
              onApplyEdits={handleApplyEdits}
              isSaving={isAutoSaving}
              hasUnsavedEdits={Object.keys(flow.inlineEdits).length > 0}
              lastSavedAt={lastSavedAt}
            />

            <button
              type="button"
              onClick={() => void handleExport()}
              disabled={!flow.resumeId || !previewData || auth.credits <= 0 || isExporting}
              className="h-10 w-full rounded-sm bg-amber-400 px-4 text-sm font-semibold text-black transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isExporting ? 'Gerando PDF...' : 'Exportar PDF final'}
            </button>
          </div>
        </div>
      </section>

      <ComoFuncionaSection />
      <PrecosSection />
      <AIEngineSection />
      <Testimonials />
      <ModelosSection />
      <FaqSection />
      <CtaFinalSection />
      <Footer variant="cv" />

      <AuthInterruptionModal
        open={isAuthModalOpen}
        onOpenChange={setIsAuthModalOpen}
        onEmailLogin={handleEmailLogin}
      />
    </main>
  );
}
