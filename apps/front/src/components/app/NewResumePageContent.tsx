'use client';

import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Info, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import GuidedHeroForm from '@/components/curriculos/GuidedHeroForm';
import { GeneratingState } from './GeneratingState';
import { buildDraftFileMeta } from '@/lib/draftStorage';
import { useAuthStore } from '@/store/authStore';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useResumeGeneration } from '@/hooks/useResumeGeneration';
import { useBillingCatalog } from '@/hooks/useBillingCatalog';
import { useIntegratedCheckout } from '@/hooks/useIntegratedCheckout';
import { ContextualCreditPaywall } from '@/components/billing/ContextualCreditPaywall';
import { IntegratedCheckoutSheet } from '@/components/billing/IntegratedCheckoutSheet';
import { motion } from 'framer-motion';

const GENERATION_STATES = new Set(['GENERATING', 'ANALYZING', 'RENDERING']);

const STEPS = [
  {
    number: 1,
    title: 'Entendemos a vaga',
    description: 'Identificamos requisitos, responsabilidades e palavras-chave importantes.',
  },
  {
    number: 2,
    title: 'Lemos seu currículo',
    description: 'Compreendemos suas experiências, conquistas e competências.',
  },
  {
    number: 3,
    title: 'Adaptamos sem inventar',
    description: 'Reorganizamos e destacamos suas experiências reais para a vaga.',
  },
  {
    number: 4,
    title: 'Você revisa e decide',
    description: 'Confira tudo, ajuste se quiser e baixe o PDF final.',
  },
] as const;

export function NewResumePageContent() {
  const router = useRouter();
  const flow = useCurriculosFlowStore();
  const credits = useAuthStore((s) => s.credits);
  const creditsExpiry = useAuthStore((s) => s.creditsExpiry);

  const { runGeneration, cancelGeneration } = useResumeGeneration();
  const { offers, isLoading: isBillingLoading, error: billingError } = useBillingCatalog();
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    checkoutUrl,
    preferenceId,
    isProcessingPackage,
    startCheckout,
  } = useIntegratedCheckout();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [contextualPaywallOpen, setContextualPaywallOpen] = useState(false);

  const isGenerating = GENERATION_STATES.has(flow.fsmState);

  const canSubmit = useMemo(() => {
    return Boolean(flow.jobDescription.trim()) && Boolean(flow.file || flow.rawText.trim() || flow.candidateId);
  }, [flow.candidateId, flow.file, flow.jobDescription, flow.rawText]);

  const startFlow = async () => {
    if (!canSubmit) {
      flow.setError('Informe a vaga e envie seu currículo em PDF/DOCX, cole o texto ou use um currículo já salvo.');
      return;
    }

    flow.setError(null);
    flow.persistDraft();
    setConfirmOpen(true);
  };

  const confirmAndGenerate = useCallback(async () => {
    setConfirmOpen(false);

    if (!credits || credits <= 0) {
      setContextualPaywallOpen(true);
      return;
    }

    const trimmedJob = flow.jobDescription.trim();
    if (!trimmedJob) {
      flow.setError('A descrição da vaga é obrigatória para a geração.');
      return;
    }

    await runGeneration(
      () => {
        setContextualPaywallOpen(true);
      },
      undefined,
      async ({ resumeId, analysis }) => {
        // Store analysis in sessionStorage for immediate display on detail page
        if (analysis) {
          sessionStorage.setItem(`analysis_${resumeId}`, JSON.stringify(analysis));
        }
        router.replace(`/app/resumes/${resumeId}`);
      }
    );
  }, [credits, flow, runGeneration, router]);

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

  const handleBuyFromPaywall = useCallback((packageId: string) => {
    void startCheckout(packageId, {
      source: 'contextual_paywall_new_resume',
      returnUrl: '/app/resumes/new',
    });
  }, [startCheckout]);

  if (isGenerating) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-8">
        <GeneratingState fsmState={flow.fsmState} onCancel={cancelGeneration} />
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto w-full max-w-7xl animate-in space-y-6 px-4 pb-12 pt-6 fade-in duration-700 sm:px-6">
        {/* Header */}
        <div className="space-y-1">
          <Button
            variant="ghost"
            size="sm"
            className="mb-2 -ml-2 text-xs text-muted-foreground hover:text-foreground"
            onClick={() => router.push('/app/resumes')}
          >
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Voltar
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Novo currículo
          </h1>
          <p className="text-sm text-muted-foreground">
            Preencha os dados abaixo para gerar um currículo otimizado para a vaga.
          </p>
        </div>

        {/* Main content: form + side panel */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_340px]">
          {/* Left: Form */}
          <div className="space-y-6">
            <GuidedHeroForm
              jobDescription={flow.jobDescription}
              rawText={flow.rawText}
              sourceMode={flow.sourceMode}
              fileName={flow.sourceFileMeta?.name ?? null}
              targetLanguage={flow.targetLanguage}
              selectedTemplate={flow.selectedTemplate}
              isSubmitting={isGenerating}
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
              widthVariant="wide"
              isFlat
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

          {/* Right: Side panel - hidden on mobile */}
          <aside className="hidden lg:block">
            <div className="sticky top-8 space-y-6">
              {/* Como funciona */}
              <div className="rounded-xl border border-border bg-surface/50 p-6">
                <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground">
                  Como funciona
                </h3>
                <ol className="space-y-5">
                  {STEPS.map((step) => (
                    <li key={step.number} className="flex gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand/10 text-[10px] font-bold text-brand">
                        {step.number}
                      </span>
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-foreground">{step.title}</p>
                        <p className="text-xs leading-relaxed text-muted-foreground">{step.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Credit info */}
              <div className="rounded-xl border border-border bg-surface/50 p-5">
                <div className="flex items-start gap-3">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <div className="space-y-1.5">
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Esta geração usará <strong className="text-foreground">1 crédito</strong> apenas se for concluída com sucesso.
                    </p>
                    <p className="text-xs font-semibold text-brand">
                      Você tem {credits} {credits === 1 ? 'crédito' : 'créditos'} disponíveis.
                    </p>
                  </div>
                </div>
              </div>

              {/* Info box */}
              <div className="rounded-xl border border-brand/10 bg-brand/5 p-5">
                <div className="flex items-start gap-3">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Após gerar, você verá uma análise da vaga e poderá revisar ou baixar o PDF.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-sm border-border bg-elevated p-6 shadow-2xl">
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-lg font-semibold tracking-tight">
              Gerar versão otimizada?
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
              Esta ação consome <strong>1 crédito</strong>. Nossa IA adaptará seu conteúdo especificamente para os requisitos desta vaga.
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
            <Button variant="brand" onClick={() => void confirmAndGenerate()} className="h-10 rounded-md px-6 text-xs font-bold uppercase tracking-widest shadow-lg shadow-brand/10">
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Paywall */}
      <ContextualCreditPaywall
        open={contextualPaywallOpen}
        onOpenChange={setContextualPaywallOpen}
        reason="gemini"
        credits={credits}
        creditsExpiry={creditsExpiry}
        offers={offers}
        isLoadingOffers={isBillingLoading}
        offersError={billingError}
        isProcessingPackage={isProcessingPackage}
        onBuyPackage={handleBuyFromPaywall}
      />

      <IntegratedCheckoutSheet
        open={isCheckoutOpen}
        onOpenChange={setIsCheckoutOpen}
        checkoutUrl={checkoutUrl}
        preferenceId={preferenceId}
      />
    </>
  );
}
