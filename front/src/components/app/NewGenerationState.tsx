'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import GuidedHeroForm from '@/components/curriculos/GuidedHeroForm';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { buildDraftFileMeta } from '@/lib/draftStorage';
import { Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function NewGenerationState() {
  const router = useRouter();
  const flow = useCurriculosFlowStore();

  const canSubmit = useMemo(() => {
    return Boolean(flow.jobDescription.trim()) && Boolean(flow.file || flow.rawText.trim());
  }, [flow.file, flow.jobDescription, flow.rawText]);

  const startFlow = async () => {
    if (!canSubmit) {
      flow.setError('Informe a vaga e envie seu curriculo em PDF/DOCX ou cole o texto para continuar.');
      return;
    }

    flow.setError(null);
    flow.persistDraft();
    router.push('/app?state=GENERATING');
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

  const handleSourceModeChange = (mode: 'file' | 'rawText') => {
    flow.setDraftFields({ sourceMode: mode });
    flow.persistDraft();
  };

  const handleRawTextChange = (text: string) => {
    flow.setDraftFields({ rawText: text });
    flow.persistDraft();
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 flex flex-col items-center justify-center px-1 py-2 sm:py-6 md:py-10">
      <div className="mb-8 max-w-2xl text-center sm:mb-10">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand shadow-inner shadow-brand/20 sm:h-16 sm:w-16">
          <Sparkles size={32} />
        </div>
        <h2 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl md:text-4xl">Novo Currículo</h2>
        <p className="mt-3 px-2 text-sm leading-relaxed text-muted-foreground sm:mt-4 sm:px-0 sm:text-base md:text-lg">
          Nossa IA vai analisar a descrição da vaga e adaptar seu currículo realçando suas qualidades mais relevantes
          para esta oportunidade.
        </p>
      </div>

      <div className="flex w-full justify-center">
        <GuidedHeroForm
          jobDescription={flow.jobDescription}
          rawText={flow.rawText}
          sourceMode={flow.sourceMode}
          fileName={flow.sourceFileMeta?.name ?? null}
          isSubmitting={flow.fsmState === 'ANALYZING' || flow.fsmState === 'GENERATING'}
          onJobDescriptionChange={(value) => {
            flow.setDraftFields({ jobDescription: value });
            flow.persistDraft();
          }}
          onRawTextChange={handleRawTextChange}
          onSourceModeChange={handleSourceModeChange}
          onFileChange={handleFileChange}
          onSubmit={() => void startFlow()}
        />
      </div>

      {flow.error ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-6 flex w-full max-w-[560px] items-center gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 shadow-lg shadow-destructive/5 sm:mt-8"
        >
          <div className="h-2 w-2 animate-pulse rounded-full bg-destructive" />
          <p className="text-sm font-bold text-destructive">{flow.error}</p>
        </motion.div>
      ) : null}

      <div className="mt-10 grid w-full max-w-4xl grid-cols-1 gap-4 text-center sm:gap-6 md:mt-12 md:grid-cols-3 md:gap-8">
        <div className="space-y-2">
          <p className="text-xl font-black text-brand">100% ATS</p>
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Otimizado para robos</p>
        </div>
        <div className="space-y-2">
          <p className="text-xl font-black text-brand">IA Integrada</p>
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Analise de semantica</p>
        </div>
        <div className="space-y-2">
          <p className="text-xl font-black text-brand">PDF Fiel</p>
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Preview em tempo real</p>
        </div>
      </div>
    </div>
  );
}
