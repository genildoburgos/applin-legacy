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
      flow.setError('Informe a vaga e envie seu currículo em PDF/DOCX ou cole o texto para continuar.');
      return;
    }

    flow.setError(null);
    flow.persistDraft();
    
    // Empurra para a URL para disparar o bootstrap do AppPage que chama runGeneration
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
    <div className="flex flex-col items-center justify-center py-4 md:py-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="mb-12 text-center max-w-2xl">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/10 text-brand shadow-inner shadow-brand/20">
          <Sparkles size={32} />
        </div>
        <h2 className="text-4xl font-black tracking-tight text-foreground">Novo Currículo</h2>
        <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
          Nossa IA vai analisar a descrição da vaga e adaptar seu currículo realçando suas qualidades mais relevantes para esta oportunidade.
        </p>
      </div>

      <div className="w-full flex justify-center">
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
          className="mt-8 w-full max-w-[560px] rounded-2xl border border-destructive/20 bg-destructive/5 p-4 flex items-center gap-3 shadow-lg shadow-destructive/5"
        >
          <div className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
          <p className="text-sm font-bold text-destructive">
            {flow.error}
          </p>
        </motion.div>
      ) : null}
      
      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-4xl text-center">
        <div className="space-y-2">
          <p className="text-brand font-black text-xl">100% ATS</p>
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Otimizado para robôs</p>
        </div>
        <div className="space-y-2">
          <p className="text-brand font-black text-xl">IA Integrada</p>
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Análise de semântica</p>
        </div>
        <div className="space-y-2">
          <p className="text-brand font-black text-xl">PDF Fiel</p>
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Preview em tempo real</p>
        </div>
      </div>
    </div>
  );
}
