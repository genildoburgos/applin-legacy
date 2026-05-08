'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import GuidedHeroForm from '@/components/curriculos/GuidedHeroForm';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useAuthStore } from '@/store/authStore';
import { buildDraftFileMeta } from '@/lib/draftStorage';
import {
  Sparkles,
  ClipboardList,
  UploadCloud,
  Languages,
  Download,
  CheckCircle2,
  Zap,
  FileText,
  ShieldCheck,
  Lightbulb
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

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
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 mx-auto max-w-7xl px-4 py-6 sm:py-8 lg:px-8">
      <header className="mb-8 lg:mb-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand/10 text-brand shadow-sm">
              <Sparkles size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">Novo Curriculo</h1>
              <p className="text-sm text-muted-foreground sm:text-base">
                Use a IA para adaptar seu curriculo a vaga e aumentar suas chances.
              </p>
            </div>
          </div>
          <Link
            href="/app?state=PAYWALL"
            className="inline-flex items-center gap-2 rounded-xl border border-brand/30 bg-brand/10 px-4 py-2 text-sm font-semibold text-brand transition-colors hover:bg-brand/15"
          >
            <Zap size={14} />
            Adquirir Creditos
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.75fr)]">
        <div className="space-y-6">
          <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
            <div className="p-1 sm:p-4 md:p-6 lg:p-8">
              <GuidedHeroForm
                jobDescription={flow.jobDescription}
                rawText={flow.rawText}
                sourceMode={flow.sourceMode}
                fileName={flow.sourceFileMeta?.name ?? null}
                targetLanguage={flow.targetLanguage}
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
                onSourceModeChange={handleSourceModeChange}
                onFileChange={handleFileChange}
                onSubmit={() => void startFlow()}
                isFlat
              />
            </div>
          </div>

          {flow.error ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 shadow-lg shadow-destructive/5"
            >
              <div className="h-2 w-2 animate-pulse rounded-full bg-destructive" />
              <p className="text-sm font-bold text-destructive">{flow.error}</p>
            </motion.div>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-8.5rem)] lg:overflow-y-auto lg:pr-1">
          <Accordion type="multiple" className="space-y-3">
            <InfoCard title="Como funciona" icon={<Zap className="text-brand" size={18} />}>
              <AccordionItem value="how-it-works" className="border-none">
                <AccordionTrigger className="py-1 text-sm font-semibold text-foreground hover:no-underline">
                  Mostrar etapas da geração
                </AccordionTrigger>
                <AccordionContent className="pt-3">
                  <div className="space-y-4">
                    <StepItem
                      icon={<ClipboardList size={16} />}
                      title="1. Cole a descricao da vaga"
                      description="A IA analisa requisitos, responsabilidades e contexto da oportunidade."
                    />
                    <StepItem
                      icon={<UploadCloud size={16} />}
                      title="2. Envie seu curriculo"
                      description="Faca upload do arquivo ou cole o texto do curriculo."
                    />
                    <StepItem
                      icon={<Languages size={16} />}
                      title="3. Selecione o idioma final"
                      description="Escolha em qual idioma o curriculo sera gerado para a vaga."
                    />
                    <StepItem
                      icon={<Sparkles size={16} />}
                      title="4. IA processa e otimiza"
                      description="O conteudo e ajustado com foco em aderencia, clareza e palavras-chave."
                    />
                    <StepItem
                      icon={<Download size={16} />}
                      title="5. Revise e exporte"
                      description="Confira as sugestoes e exporte o curriculo final em PDF."
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </InfoCard>

            <InfoCard title="O que voce recebe" icon={<ShieldCheck className="text-brand" size={18} />}>
              <AccordionItem value="outcomes" className="border-none">
                <AccordionTrigger className="py-1 text-sm font-semibold text-foreground hover:no-underline">
                  Mostrar beneficios
                </AccordionTrigger>
                <AccordionContent className="pt-3">
                  <ul className="mb-4 space-y-2.5">
                    <CheckItem label="Palavras-chave ATS relevantes" />
                    <CheckItem label="Aderencia a vaga e requisitos" />
                    <CheckItem label="Clareza, impacto e resultados" />
                    <CheckItem label="Exportacao fiel em PDF" />
                  </ul>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
                    <BenefitItem
                      title="100% ATS"
                      subtitle="Otimizado para robos"
                      icon={<Zap size={14} />}
                    />
                    <BenefitItem
                      title="IA Integrada"
                      subtitle="Analise inteligente"
                      icon={<Sparkles size={14} />}
                    />
                    <BenefitItem
                      title="PDF Fiel"
                      subtitle="Preview em tempo real"
                      icon={<FileText size={14} />}
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </InfoCard>
          </Accordion>

          <div className="rounded-2xl border border-brand/10 bg-brand/5 p-4">
            <div className="flex gap-3">
              <Lightbulb className="mt-0.5 shrink-0 text-brand" size={18} />
              <p className="text-sm leading-relaxed text-foreground/80">
                <span className="font-bold text-brand">Dica:</span> cole a descricao completa da vaga para melhores resultados.
              </p>
            </div>
          </div>
        </aside>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar geração</DialogTitle>
            <DialogDescription>
              Você está prestes a gerar um currículo adaptado para esta vaga. Isso consumirá 1 crédito.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-md border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
            Créditos disponíveis: <span className="font-semibold text-foreground">{credits}</span>
          </div>
          <DialogFooter className="gap-2 sm:justify-end">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancelar
            </Button>
            <Button variant="brand" onClick={confirmAndStartFlow}>
              Confirmar e gerar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function InfoCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-2xl bg-brand/10">
          {icon}
        </div>
        <h3 className="font-bold text-foreground">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function StepItem({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="flex gap-3">
      <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        {icon}
      </div>
      <div className="space-y-1">
        <h4 className="text-sm font-bold text-foreground leading-none">{title}</h4>
        <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function CheckItem({ label }: { label: string }) {
  return (
    <li className="flex items-center gap-2 text-sm text-foreground/80">
      <CheckCircle2 size={16} className="text-brand" />
      <span>{label}</span>
    </li>
  );
}

function BenefitItem({ title, subtitle, icon }: { title: string; subtitle: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand">
        {icon}
      </div>
      <div>
        <p className="text-xs font-black text-brand uppercase tracking-tight">{title}</p>
        <p className="text-[10px] font-medium text-muted-foreground leading-none">{subtitle}</p>
      </div>
    </div>
  );
}

