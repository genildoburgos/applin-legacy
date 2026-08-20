'use client';

import { useCallback, useState } from 'react';
import { Check, Eye, FileText, Files, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { formatPlanPrice, type PlanId } from '@/lib/billing';
import { billingService } from '@/services/billing.service';
import { getAttributionSnapshot } from '@/lib/attribution';
import { preparePublicDraft } from '@/features/canvas/generation/resume-generation.service';
import { IntegratedCheckoutSheet } from '@/components/billing/IntegratedCheckoutSheet';
import { useKitCandidaturaStore } from '../../store/useKitCandidaturaStore';
import { useKitCandidaturaAnalytics } from '../../hooks/useKitCandidaturaAnalytics';
import { StepNavigation } from '../shared/StepNavigation';

interface PlanOption {
  id: PlanId;
  name: string;
  description: string;
  features: string[];
  highlight?: boolean;
  icon: typeof Files;
}

const PLANS: PlanOption[] = [
  {
    id: 'CURRICULUM_PRO',
    name: 'Currículo Pro',
    description: 'Currículo profissional revisado e organizado com IA.',
    icon: Files,
    features: [
      'Currículo otimizado com IA',
      'PDF pronto para candidatura',
      'Word (DOCX) editável',
      '3 modelos compatíveis com ATS',
    ],
  },
  {
    id: 'APPLICATION_KIT',
    name: 'Candidatura para a Vaga',
    description: 'Tudo do Currículo Pro, adaptado para a vaga escolhida.',
    icon: FileText,
    features: [
      'Currículo otimizado com IA',
      'Relatório de compatibilidade ATS',
      'Carta de apresentação personalizada',
      'Mensagens para WhatsApp e e-mail',
    ],
    highlight: true,
  },
  {
    id: 'INTERVIEW_KIT',
    name: 'Candidatura + Entrevista',
    description: 'Tudo da Candidatura, mais preparação completa para entrevista.',
    icon: Eye,
    features: [
      'Perguntas prováveis e respostas sugeridas',
      'Roteiro de apresentação de 30s e 60s',
      'Pontos fortes e possíveis objeções',
      'Todos os benefícios da Candidatura',
    ],
  },
];

// For this feature, we assume BR region and pt language
const region = 'BR' as const;
const lang = 'pt';

export function PlansStep() {
  const draft = useKitCandidaturaStore((s) => s.draft);
  const updateDraft = useKitCandidaturaStore((s) => s.updateDraft);
  const goNext = useKitCandidaturaStore((s) => s.goNext);
  const goBack = useKitCandidaturaStore((s) => s.goBack);
  const setError = useKitCandidaturaStore((s) => s.setError);
  const error = useKitCandidaturaStore((s) => s.error);
  const { trackStepBackClicked, trackDraftCreated } = useKitCandidaturaAnalytics();

  const [selectedPlan, setSelectedPlan] = useState<PlanId>('APPLICATION_KIT');
  const [isLoading, setIsLoading] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [preferenceId, setPreferenceId] = useState<string | null>(null);

  const handleSelectPlan = (planId: PlanId) => {
    setSelectedPlan(planId);
    if (error) setError(null);
  };

  const handleStartPayment = useCallback(async () => {
    if (!selectedPlan) return;
    setIsLoading(true);
    setError(null);

    try {
      // Step 1: Create server-side draft if needed
      let draftId = draft.draftId;
      let editToken = draft.publicEditToken;

      if (!draftId) {
        const controller = new AbortController();
        const attribution = getAttributionSnapshot();

        const payload = {
          email: draft.email,
          rawText: draft.resumeMode === 'text' ? draft.resumeRawText : '',
          fileBase64: draft.resumeMode === 'file' ? draft.resumeFileBase64 : null,
          fileMimeType: draft.resumeMode === 'file' ? draft.resumeFileMimeType : null,
          jobDescription: draft.jobDescription,
          targetLanguage: 'pt' as const,
          selectedTemplate: 'harvard',
          situation: draft.situation,
          experienceType: draft.experienceType,
          consentGiven: true,
          createIdempotencyKey: draft.createIdempotencyKey,
          finalizeIdempotencyKey: draft.finalizeIdempotencyKey,
          attribution: attribution.firstTouch || attribution.lastTouch
            ? JSON.stringify(attribution)
            : undefined,
        };

        const result = await preparePublicDraft(payload as never, controller.signal);
        draftId = (result as { draftId?: string }).draftId ?? null;
        editToken = (result as { publicEditToken?: string }).publicEditToken ?? null;

        if (draftId) {
          updateDraft({ draftId, publicEditToken: editToken });
          trackDraftCreated(draftId, draftId);
        }
      }

      if (!draftId || !editToken) {
        setError('Erro ao criar rascunho. Tente novamente.');
        setIsLoading(false);
        return;
      }

      // Step 2: Create checkout
      const returnUrl = typeof window !== 'undefined'
        ? `${window.location.origin}/kitCandidatura?payment=success&orderId=`
        : undefined;

      const attribution = getAttributionSnapshot();
      const checkoutResponse = await billingService.createPublicCheckout(
        draft.email,
        draftId,
        editToken,
        returnUrl,
        attribution.lastTouch?.utm_source,
        attribution.lastTouch?.utm_medium,
        attribution.lastTouch?.utm_campaign,
        undefined, // couponCode
        region,
        lang,
        attribution,
        undefined, // offerId
        undefined, // offerCode
        selectedPlan,
      );

      setCheckoutUrl(checkoutResponse.initPoint);
      setPreferenceId(checkoutResponse.preferenceId);
      updateDraft({ pendingOrderId: checkoutResponse.orderId ?? null });
      setCheckoutOpen(true);
    } catch {
      setError('Falha ao iniciar pagamento. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedPlan, draft, updateDraft, setError, trackDraftCreated]);

  const handleCheckoutClose = useCallback((open: boolean) => {
    setCheckoutOpen(open);
    if (!open && draft.pendingOrderId) {
      goNext();
    }
  }, [draft.pendingOrderId, goNext]);

  const handleBack = () => {
    trackStepBackClicked('plans');
    goBack();
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto p-5">
        <p className="text-sm text-muted-foreground">
          Escolha como deseja receber o resultado.
        </p>

        {/* Plan cards */}
        <div className="mt-4 grid grid-cols-1 gap-3">
          {PLANS.map((plan) => {
            const Icon = plan.icon;
            const isSelected = selectedPlan === plan.id;

            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => handleSelectPlan(plan.id)}
                className={cn(
                  'relative flex w-full flex-col gap-3 rounded-2xl border p-4 text-left transition-all',
                  isSelected
                    ? 'border-brand bg-brand/5 ring-2 ring-brand/20 shadow-md shadow-brand/5'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                )}
              >
                {plan.highlight && isSelected && (
                  <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-brand px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-brand-foreground shadow-sm">
                    Mais Escolhido
                  </div>
                )}

                {/* Header: icon + title + price */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-lg',
                      isSelected ? 'bg-brand/10 text-brand' : 'bg-slate-100 text-slate-500',
                    )}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{plan.name}</h3>
                      <p className="text-[10px] text-slate-500">{plan.description}</p>
                    </div>
                  </div>
                  <span className="shrink-0 text-lg font-extrabold text-slate-900">
                    {formatPlanPrice(plan.id, region, lang)}
                  </span>
                </div>

                {/* Features */}
                <ul className={cn(
                  'space-y-1.5 text-[11px] text-slate-600 transition-all',
                  isSelected ? 'block' : 'hidden sm:block',
                )}>
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-1.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                {/* Payment info */}
                <span className="text-[9px] text-slate-400">
                  Pagamento único · Sem assinatura
                </span>
              </button>
            );
          })}
        </div>

        {error && (
          <p className="mt-3 text-xs text-destructive">{error}</p>
        )}

        {/* Social proof */}
        <div className="mt-5 space-y-3">
          {/* Trust badge */}
          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-700">
            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
              <Check className="h-2.5 w-2.5 stroke-[3.5]" />
            </span>
            <span>Pagamento único · Sem assinatura · Garantia de 7 dias</span>
          </div>

          {/* ATS platforms */}
          <div className="text-center">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Compatível com as maiores plataformas
            </p>
            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5">
              {['Gupy', 'LinkedIn', 'InfoJobs', 'Catho', 'Indeed', 'Vagas.com'].map((platform) => (
                <span
                  key={platform}
                  className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600"
                >
                  {platform}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <StepNavigation
        onContinue={handleStartPayment}
        onBack={handleBack}
        continueDisabled={!selectedPlan || isLoading}
        isLoading={isLoading}
        continueLabel={isLoading ? 'Preparando pagamento...' : `Pagar ${formatPlanPrice(selectedPlan, region, lang)}`}
      />

      <IntegratedCheckoutSheet
        open={checkoutOpen}
        onOpenChange={handleCheckoutClose}
        checkoutUrl={checkoutUrl}
        preferenceId={preferenceId}
      />
    </div>
  );
}
