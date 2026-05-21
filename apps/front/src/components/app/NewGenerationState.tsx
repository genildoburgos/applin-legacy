'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import GuidedHeroForm from '@/components/curriculos/GuidedHeroForm';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { buildDraftFileMeta } from '@/lib/draftStorage';
import { useAuthStore } from '@/store/authStore';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';

export function NewGenerationState({ onGenerate }: { onGenerate?: () => void }) {
  const router = useRouter();
  const flow = useCurriculosFlowStore();
  const credits = useAuthStore((s) => s.credits);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const canSubmit = useMemo(() => {
    return Boolean(flow.jobDescription.trim()) && Boolean(flow.file || flow.rawText.trim() || flow.candidateId);
  }, [flow.candidateId, flow.file, flow.jobDescription, flow.rawText]);

  const startFlow = async () => {
    if (!canSubmit) {
      flow.setError('Informe a vaga e envie seu curriculo em PDF/DOCX, cole o texto ou use um curriculo ja salvo.');
      return;
    }

    flow.setError(null);
    flow.persistDraft();
    setConfirmOpen(true);
  };

  const confirmAndStartFlow = () => {
    setConfirmOpen(false);

    // Caminho principal: acao disparada pela FSM dona do fluxo (AppPage), sem depender de URL.
    if (onGenerate) {
      onGenerate();
      return;
    }

    // Fallback de compatibilidade externa/legada (ex.: links antigos com query action=generate).
    // Nao usar como caminho normal do app.
    router.push('/app/resumes?compose=1&action=generate');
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
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 h-full w-full px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto w-full max-w-[640px] space-y-6">
        <GuidedHeroForm
          jobDescription={flow.jobDescription}
          rawText={flow.rawText}
          sourceMode={flow.sourceMode}
          fileName={flow.sourceFileMeta?.name ?? null}
          targetLanguage={flow.targetLanguage}
          selectedTemplate={flow.selectedTemplate}
          isSubmitting={flow.fsmState === 'ANALYZING' || flow.fsmState === 'GENERATING'}
          onJobDescriptionChange={(value) => {
            flow.setDraftFields({ jobDescription: value });
            flow.persistDraft();
          }}
          onRawTextChange={handleRawTextChange}
          onTargetLanguageChange={(value) => {
            flow.setDraftFields({ targetLanguage: value });
            flow.persistDraft();
          }}
          onTemplateChange={(value) => {
            flow.setDraftFields({ selectedTemplate: value });
            flow.persistDraft();
          }}
          onSourceModeChange={handleSourceModeChange}
          onFileChange={handleFileChange}
          onSubmit={() => void startFlow()}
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

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-sm border-border bg-elevated p-6 shadow-2xl">
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-lg font-semibold tracking-tight">
              Gerar Relatório de Aderência e Currículo Final?
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
              ✨ <strong>Seu primeiro mapeamento completo é por nossa conta.</strong> Nossa IA adaptará seu conteúdo especificamente para os requisitos desta vaga.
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
            <Button variant="brand" onClick={confirmAndStartFlow} className="h-10 rounded-md px-6 text-xs font-bold uppercase tracking-widest shadow-lg shadow-brand/10">
              Desbloquear Minha Análise Grátis
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
