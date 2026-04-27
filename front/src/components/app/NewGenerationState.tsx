'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import GuidedHeroForm from '@/components/curriculos/GuidedHeroForm';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { buildDraftFileMeta } from '@/lib/draftStorage';

export function NewGenerationState() {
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
    flow.setFsmState('ANALYZING');
    flow.persistDraft();
    // A lógica de geração automática no useEffect do AppPage irá pegar o estado ANALYZING/GENERATING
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
    <div className="flex flex-col items-center justify-center py-8">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Adaptar novo currículo</h2>
        <p className="mt-2 text-muted-foreground">Envie os dados da vaga e seu currículo base para começar.</p>
      </div>

      <div className="w-full max-w-3xl">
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

        {flow.error ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 w-full rounded-xl border border-destructive/20 bg-destructive/5 p-4 flex items-center gap-3"
          >
            <div className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
            <p className="text-xs font-medium text-destructive">
              {flow.error}
            </p>
          </motion.div>
        ) : null}
      </div>
    </div>
  );
}
