'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Eye,
  FileText,
  Files,
  Loader2,
  RotateCcw,
  Star,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { formatPlanPrice, type PlanId } from '@/lib/billing';
import { testimonials } from '@/config/landing-config';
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
  highlight?: boolean;
  icon: typeof Files;
}

type CheckoutTrackingState =
  | 'idle'
  | 'creating'
  | 'waiting'
  | 'popup_blocked'
  | 'processing'
  | 'error'
  | 'expired';

const PLANS: PlanOption[] = [
  { id: 'CURRICULUM_PRO', name: 'Currículo Pro', description: 'Currículo profissional revisado e organizado com IA.', icon: Files },
  { id: 'APPLICATION_KIT', name: 'Candidatura para a Vaga', description: 'Tudo do Currículo Pro, adaptado para a vaga escolhida.', icon: FileText, highlight: true },
  { id: 'INTERVIEW_KIT', name: 'Candidatura + Entrevista', description: 'Tudo da Candidatura, mais preparação completa para entrevista.', icon: Eye },
];

const PLAN_FEATURES: Record<PlanId, string[]> = {
  CURRICULUM_PRO: [
    'Currículo profissional revisado e organizado com IA',
    '3 modelos profissionais compatíveis com ATS',
    'PDF + DOCX editável',
    'Edição e histórico salvos no app',
  ],
  APPLICATION_KIT: [
    'Currículo adaptado especificamente para a vaga escolhida',
    'Relatório de compatibilidade e palavras-chave',
    'Carta de apresentação personalizada',
    'Mensagens para WhatsApp e e-mail do recrutador',
    'Pontos fortes e pontos que merecem atenção na vaga',
    'Tudo incluso no Currículo Pro',
  ],
  INTERVIEW_KIT: [
    'Perguntas prováveis e respostas sugeridas',
    'Roteiro de apresentação de 30s e 60s',
    'Pontos fortes e possíveis objeções a antecipar',
    'Tudo incluso na Candidatura para a Vaga',
  ],
};

const CTA_LABELS: Record<PlanId, string> = {
  CURRICULUM_PRO: 'DESBLOQUEAR CURRÍCULO PRO',
  APPLICATION_KIT: 'DESBLOQUEAR CANDIDATURA',
  INTERVIEW_KIT: 'DESBLOQUEAR CANDIDATURA + ENTREVISTA',
};

const ATS_PLATFORMS = ['Gupy', 'LinkedIn', 'InfoJobs', 'Catho', 'Indeed', 'Vagas.com', 'Sólides'];
const region = 'BR' as const;
const lang = 'pt';

export function PlansStep() {
  const draft = useKitCandidaturaStore((state) => state.draft);
  const updateDraft = useKitCandidaturaStore((state) => state.updateDraft);
  const goBack = useKitCandidaturaStore((state) => state.goBack);
  const setError = useKitCandidaturaStore((state) => state.setError);
  const error = useKitCandidaturaStore((state) => state.error);
  const { trackStepBackClicked, trackDraftCreated } = useKitCandidaturaAnalytics();

  const [selectedPlan, setSelectedPlan] = useState<PlanId>('APPLICATION_KIT');
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [carouselReset, setCarouselReset] = useState(0);
  const [checkoutState, setCheckoutState] = useState<CheckoutTrackingState>('idle');
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [preferenceId, setPreferenceId] = useState<string | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveTestimonial((current) => (current + 1) % testimonials.length);
    }, 6000);
    return () => window.clearInterval(interval);
  }, [carouselReset]);

  useEffect(() => {
    const orderId = draft.pendingOrderId;
    const token = draft.publicEditToken;
    if (!orderId || !token || (checkoutState !== 'waiting' && checkoutState !== 'processing')) return;

    let active = true;
    const poll = async () => {
      try {
        const status = await billingService.getOrderProgress(orderId, token);
        if (!active) return;
        if (status.status === 'APPROVED_CREDITED') {
          if (status.productStatus === 'READY') {
            window.location.assign(`/pedido/${orderId}`);
            return;
          }
          setCheckoutState('processing');
        } else if (status.status === 'EXPIRED' || status.status === 'PRICE_STALE') {
          setCheckoutState('expired');
          return;
        } else if (status.status === 'CREDIT_FAILED' || status.status === 'DELIVERY_FAILED' || status.status === 'failure') {
          setCheckoutError('O pagamento não foi concluído. Tente novamente.');
          setCheckoutState('error');
          return;
        }
        window.setTimeout(poll, 4000);
      } catch {
        if (active) window.setTimeout(poll, 4000);
      }
    };
    const timeout = window.setTimeout(poll, 4000);
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [checkoutState, draft.pendingOrderId, draft.publicEditToken]);

  const selectTestimonial = (index: number) => {
    setActiveTestimonial((index + testimonials.length) % testimonials.length);
    setCarouselReset((value) => value + 1);
  };

  const handleStartPayment = useCallback(async () => {
    setCheckoutState('creating');
    setCheckoutError(null);
    setError(null);

    try {
      let draftId = draft.draftId;
      let editToken = draft.publicEditToken;
      if (!draftId) {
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
          attribution: attribution.firstTouch || attribution.lastTouch ? JSON.stringify(attribution) : undefined,
        };
        const result = await preparePublicDraft(payload as never, new AbortController().signal);
        draftId = (result as { draftId?: string }).draftId ?? null;
        editToken = (result as { publicEditToken?: string }).publicEditToken ?? null;
        if (draftId) {
          updateDraft({ draftId, publicEditToken: editToken });
          trackDraftCreated(draftId, draftId);
        }
      }
      if (!draftId || !editToken) throw new Error('Erro ao criar rascunho. Tente novamente.');

      const attribution = getAttributionSnapshot();
      const response = await billingService.createPublicCheckout(
        draft.email, draftId, editToken, undefined,
        attribution.lastTouch?.utm_source, attribution.lastTouch?.utm_medium,
        attribution.lastTouch?.utm_campaign, undefined, region, lang,
        attribution, undefined, undefined, selectedPlan,
      );
      setCheckoutUrl(response.initPoint);
      setPreferenceId(response.preferenceId);
      updateDraft({ pendingOrderId: response.orderId ?? null });
      if (!response.initPoint) {
        setCheckoutState('popup_blocked');
        return;
      }
      setCheckoutOpen(true);
      setCheckoutState('waiting');
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : 'Falha ao iniciar pagamento. Tente novamente.';
      setCheckoutError(message);
      setError(message);
      setCheckoutState('error');
    }
  }, [draft, selectedPlan, setError, trackDraftCreated, updateDraft]);

  const currentTestimonial = testimonials[activeTestimonial];
  const isLoading = checkoutState === 'creating';
  const ctaLabel = `${CTA_LABELS[selectedPlan]} · ${formatPlanPrice(selectedPlan, region, lang)}`;

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto p-5">
        <p className="text-sm text-muted-foreground">Escolha como deseja receber o resultado.</p>

        <div className="mt-4 grid grid-cols-1 gap-3">
          {PLANS.map((plan) => {
            const Icon = plan.icon;
            const isSelected = selectedPlan === plan.id;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => { setSelectedPlan(plan.id); setError(null); }}
                className={cn(
                  'relative flex w-full flex-col gap-3 rounded-2xl border p-4 text-left transition-all',
                  isSelected ? 'border-brand bg-brand/5 ring-2 ring-brand/20 shadow-md shadow-brand/5' : 'border-border bg-card hover:border-brand/40 hover:bg-muted/40',
                )}
              >
                {plan.highlight && isSelected && <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-brand px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-brand-foreground shadow-sm">Mais escolhido</span>}
                <span className="flex items-start justify-between gap-3">
                  <span className="flex items-center gap-2">
                    <span className={cn('flex h-8 w-8 items-center justify-center rounded-lg', isSelected ? 'bg-brand/10 text-brand' : 'bg-muted text-muted-foreground')}><Icon className="h-4 w-4" /></span>
                    <span><span className="block text-sm font-bold text-foreground">{plan.name}</span><span className="block text-[10px] text-muted-foreground">{plan.description}</span></span>
                  </span>
                  <span className="shrink-0 text-lg font-extrabold text-foreground">{formatPlanPrice(plan.id, region, lang)}</span>
                </span>
                <ul className={cn('space-y-1.5 text-[11px] text-muted-foreground', isSelected ? 'block' : 'hidden sm:block')}>
                  {PLAN_FEATURES[plan.id].map((feature) => <li key={feature} className="flex items-start gap-1.5"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" /><span>{feature}</span></li>)}
                </ul>
                <span className="text-[9px] text-muted-foreground">Pagamento único · Sem assinatura</span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-col items-center justify-center gap-2 text-xs font-semibold text-foreground sm:flex-row sm:gap-5">
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-brand text-[10px] font-extrabold text-brand-foreground" aria-label="Product Hunt">P</span>
            <span>Product Hunt</span>
            <span className="flex" aria-label="5 estrelas">{[0, 1, 2, 3, 4].map((star) => <Star key={star} className="h-3 w-3 fill-brand text-brand" />)}</span>
            <span>5.0</span>
          </span>
          <span>+1.800 currículos gerados</span>
        </div>

        <div className="mt-4 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Compatível com as maiores plataformas</p>
          <div className="ats-marquee relative mt-2 overflow-hidden before:absolute before:inset-y-0 before:left-0 before:z-10 before:w-10 before:bg-gradient-to-r before:from-background before:to-transparent after:absolute after:inset-y-0 after:right-0 after:z-10 after:w-10 after:bg-gradient-to-l after:from-background after:to-transparent">
            <div className="ats-marquee-track flex w-max gap-2 py-1">
              {[...ATS_PLATFORMS, ...ATS_PLATFORMS].map((platform, index) => <span key={`${platform}-${index}`} className="rounded-full bg-muted px-3 py-1 text-[10px] font-semibold text-muted-foreground">{platform}</span>)}
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-border bg-card p-4">
          <div className="flex gap-0.5" aria-label="5 estrelas">{[0, 1, 2, 3, 4].map((star) => <Star key={star} className="h-3.5 w-3.5 fill-brand text-brand" />)}</div>
          <p className="mt-2 text-xs leading-relaxed text-foreground">“{currentTestimonial.text.replaceAll('**', '')}”</p>
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              {currentTestimonial.imageSrc || currentTestimonial.photoUrl ? (
                <Image src={currentTestimonial.imageSrc ?? currentTestimonial.photoUrl ?? ''} alt={currentTestimonial.imageAlt ?? `Foto de ${currentTestimonial.name}`} width={36} height={36} className="h-9 w-9 rounded-full object-cover" />
              ) : <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand">{currentTestimonial.initials}</span>}
              <span className="min-w-0"><strong className="block truncate text-xs text-foreground">{currentTestimonial.name}</strong><span className="block truncate text-[10px] text-muted-foreground">{currentTestimonial.context}</span></span>
            </div>
            <div className="flex gap-1">
              <Button type="button" variant="ghost" size="icon-xs" onClick={() => selectTestimonial(activeTestimonial - 1)} aria-label="Depoimento anterior"><ChevronLeft /></Button>
              <Button type="button" variant="ghost" size="icon-xs" onClick={() => selectTestimonial(activeTestimonial + 1)} aria-label="Próximo depoimento"><ChevronRight /></Button>
            </div>
          </div>
          <div className="mt-3 flex justify-center gap-1.5">{testimonials.map((testimonial, index) => <button key={testimonial.id} type="button" onClick={() => selectTestimonial(index)} aria-label={`Mostrar depoimento ${index + 1}`} className={cn('h-1.5 rounded-full transition-all', index === activeTestimonial ? 'w-4 bg-brand' : 'w-1.5 bg-muted-foreground/30')} />)}</div>
        </div>

        {checkoutState !== 'idle' && (
          <div className="mt-3 rounded-xl border border-border bg-muted/40 p-3 text-xs text-muted-foreground" role="status">
            {checkoutState === 'creating' && <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin text-brand" />Preparando pagamento...</span>}
            {checkoutState === 'waiting' && <span>Aguardando a confirmação do pagamento na janela segura.</span>}
            {checkoutState === 'processing' && <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin text-brand" />Confirmando pagamento...</span>}
            {checkoutState === 'popup_blocked' && <span className="space-y-2"><span className="flex gap-2"><CircleAlert className="h-4 w-4 shrink-0 text-brand" />Permita pop-ups nas configurações do navegador e tente novamente.</span><Button type="button" variant="outline" size="sm" onClick={handleStartPayment}><RotateCcw />Tentar novamente</Button></span>}
            {checkoutState === 'error' && <span className="space-y-2"><span className="block text-destructive">{checkoutError}</span><Button type="button" variant="outline" size="sm" onClick={handleStartPayment}><RotateCcw />Tentar novamente</Button></span>}
            {checkoutState === 'expired' && <span className="space-y-2"><span className="block">Esta sessão de pagamento expirou.</span><Button type="button" variant="outline" size="sm" onClick={() => setCheckoutState('idle')}>Iniciar novo pagamento</Button></span>}
          </div>
        )}
        {error && checkoutState === 'idle' && <p className="mt-3 text-xs text-destructive">{error}</p>}
        <style>{`@keyframes kit-ats-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } } .ats-marquee-track { animation: kit-ats-marquee 25s linear infinite; }`}</style>
      </div>

      <StepNavigation
        onContinue={handleStartPayment}
        onBack={() => { trackStepBackClicked('plans'); goBack(); }}
        continueDisabled={isLoading || checkoutState === 'waiting' || checkoutState === 'processing'}
        continueLabel={isLoading ? 'Otimizando...' : ctaLabel}
      />
      <IntegratedCheckoutSheet open={checkoutOpen} onOpenChange={setCheckoutOpen} checkoutUrl={checkoutUrl} preferenceId={preferenceId} />
    </div>
  );
}
