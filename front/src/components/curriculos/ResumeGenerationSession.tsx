'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import SyncHeroForm from '@/components/curriculos/SyncHeroForm';
import ProcessLogAnimation from '@/components/curriculos/ProcessLogAnimation';
import AuthInterruptionModal from '@/components/curriculos/AuthInterruptionModal';
import ResultsGallery from '@/components/curriculos/ResultsGallery';
import { resolveExportTemplate } from '@/components/curriculos/PaywallGuard';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useAuthStore } from '@/store/authStore';
import { resumesService } from '@/services/resumes.service';
import { buildDraftFileMeta } from '@/lib/draftStorage';

type FlowState = ReturnType<typeof useCurriculosFlowStore.getState>;

export default function ResumeGenerationSession() {
  const flow = useCurriculosFlowStore();
  const auth = useAuthStore();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const savePromiseRef = useRef<Promise<void> | null>(null);

  const canSubmit = useMemo(() => {
    return Boolean(flow.jobDescription.trim()) && Boolean(flow.file);
  }, [flow.file, flow.jobDescription]);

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
      flow.setError('Preencha a vaga e envie seu currículo em PDF ou DOCX.');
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
  const isSubmitting = flow.fsmState === 'ANALYZING' || flow.fsmState === 'RECOVERY_SYNC';
  const isResultsReady = flow.fsmState === 'REVIEW_MODE' || flow.fsmState === 'FINAL_GEN';

  return (
    <>
      <section className="relative overflow-hidden border-t border-slate-800/40 bg-[#0A0F14] pb-10 pt-24">
        <div className="pointer-events-none absolute left-[-10%] top-[-15%] h-[420px] w-[420px] rounded-full bg-[#EAB308]/10 blur-[120px]" />
        <div className="relative mx-auto max-w-7xl px-6 md:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-2">
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="flex flex-col items-start pb-16 text-left lg:pb-24"
              >
                <h1 className="mb-6 text-4xl font-extrabold leading-tight tracking-tight text-slate-100 md:text-5xl lg:text-6xl">
                  O currículo estratégico para a <span className="text-[#EAB308]">vaga que você quer.</span>
                </h1>

                <p className="mb-10 max-w-xl text-lg leading-relaxed text-slate-400 md:text-xl">
                  Use o PDF ou DOCx que você já tem. O Applin usa IA para reestruturar e inserir as palavras-chave
                  certas para a vaga que você quer.
                </p>

                <div className="flex w-full flex-col items-center gap-6 sm:w-auto sm:flex-row">
                  <Link href="/curriculos/cadastro" className="w-full sm:w-auto">
                    <button
                      type="button"
                      className="w-full rounded-sm bg-[#EAB308] px-10 py-5 text-sm font-bold uppercase tracking-widest text-black shadow-[0_0_20px_rgba(234,179,8,0.2)] transition-all duration-300 hover:bg-[#FACC15] hover:shadow-[0_0_35px_rgba(234,179,8,0.4)] sm:w-auto"
                    >
                      Otimizar meu Currículo Agora
                    </button>
                  </Link>
                  <Link
                    href="#como-funciona"
                    className="flex items-center gap-2 text-sm font-medium uppercase tracking-widest text-slate-400 transition-colors duration-300 hover:text-white"
                  >
                    Ver como funciona <span className="text-lg leading-none">↓</span>
                  </Link>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                  <span>POWERED BY GOOGLE GEMINI</span>
                  <span className="mx-1 font-bold text-[#EAB308]">•</span>
                  <span>100% VALIDADO PARA ATS</span>
                  <span className="mx-1 font-bold text-[#EAB308]">•</span>
                  <span>ESTRUTURA DE ALTO IMPACTO</span>
                </div>
              </motion.div>
            </div>

            <div className="space-y-4">
              <SyncHeroForm
                jobDescription={flow.jobDescription}
                targetLanguage={flow.targetLanguage}
                fileName={flow.sourceFileMeta?.name ?? null}
                onJobDescriptionChange={(value) => {
                  flow.setDraftFields({ jobDescription: value });
                  flow.persistDraft();
                }}
                onLanguageChange={(value) => {
                  flow.setDraftFields({ targetLanguage: value });
                  flow.persistDraft();
                }}
                onFileChange={handleFileChange}
                onSubmit={() => void startFlow()}
                isSubmitting={isSubmitting}
              />

              <ProcessLogAnimation state={flow.fsmState} />

              {flow.error ? (
                <p className="rounded-sm border border-red-500/40 bg-red-950/40 p-3 text-sm text-red-200">
                  {flow.error}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <ResultsGallery
        isReady={isResultsReady}
        resumeId={flow.resumeId}
        previewData={previewData}
        selectedTemplate={flow.selectedTemplate}
        onTemplateChange={(template) => {
          flow.setDraftFields({ selectedTemplate: template });
          flow.persistDraft();
        }}
        onApplyEdits={handleApplyEdits}
        isSaving={isAutoSaving}
        hasUnsavedEdits={Object.keys(flow.inlineEdits).length > 0}
        lastSavedAt={lastSavedAt}
        credits={auth.credits}
        accountPlan={auth.accountPlan}
        isExporting={isExporting}
        onExport={() => void handleExport()}
      />

      <AuthInterruptionModal
        open={isAuthModalOpen}
        onOpenChange={setIsAuthModalOpen}
        onEmailLogin={handleEmailLogin}
      />
    </>
  );
}
