'use client';

import { useEffect, useRef, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { usePolling } from '@/hooks/usePolling';
import { appService } from '@/services/app.service';
import { billingService } from '@/services/billing.service';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, Coins, Loader2, Zap, ArrowRight, ShieldCheck, Clock } from 'lucide-react';
import { AppConfigResponse } from '@/types';
import { toast } from '@/store/toastStore';
import { BillingHistory } from './BillingHistory';
import { trackEvent } from '@/lib/analytics';

const POLLING_MAX_ATTEMPTS = 12;

export function PaywallState() {
  const credits = useAuthStore((s) => s.credits);
  const userId = useAuthStore((s) => s.user?.id);
  const fetchCredits = useAuthStore((s) => s.fetchCredits);
  const checkoutReturn = useAuthStore((s) => s.checkoutReturn);
  const clearCheckoutReturn = useAuthStore((s) => s.clearCheckoutReturn);
  const resumeId = useCurriculosFlowStore((s) => s.resumeId);
  const setFsmState = useCurriculosFlowStore((s) => s.setFsmState);

  const [config, setConfig] = useState<AppConfigResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [showSuccessBanner, setShowSuccessBanner] = useState(false);

  const previousCreditsRef = useRef(credits);
  const processingBannerTrackedRef = useRef(false);
  const creditsUpdateDetectedRef = useRef(false);

  const paymentStatus = checkoutReturn.paymentStatus;
  const requestId = checkoutReturn.requestId ?? undefined;
  const hasResumeReady = !!resumeId;
  const packageEntries = config?.billingPackages ? Object.entries(config.billingPackages) : [];

  const shouldShowProcessing = paymentStatus === 'pending' || paymentStatus === 'success';

  useEffect(() => {
    trackEvent('paywall_view');
  }, []);

  const { hasTimeout, reset: forceRetry } = usePolling(
    async () => {
      const creditsBefore = useAuthStore.getState().credits;
      await fetchCredits();
      const creditsAfter = useAuthStore.getState().credits;
      const hasCreditsUpdated = creditsAfter > creditsBefore;
      creditsUpdateDetectedRef.current = hasCreditsUpdated;
      return hasCreditsUpdated;
    },
    {
      enabled: shouldShowProcessing,
      strategy: [0, 5000, 10000, 20000, 30000, 60000],
      maxAttempts: POLLING_MAX_ATTEMPTS,
      onStart: () => {
        creditsUpdateDetectedRef.current = false;
        trackEvent('polling_creditos_iniciado', {
          paymentStatus,
          userId: userId ?? undefined,
          resumeId: resumeId ?? undefined,
          requestId,
          maxAttempts: POLLING_MAX_ATTEMPTS,
        });
      },
      onBackoffApplied: ({ attempt, delayMs, maxAttempts }) => {
        trackEvent('polling_creditos_backoff_aplicado', {
          paymentStatus,
          attempt,
          delayMs,
          maxAttempts,
          userId: userId ?? undefined,
          resumeId: resumeId ?? undefined,
          requestId,
        });
      },
      onAttempt: ({ attempt, delayMs, maxAttempts }) => {
        trackEvent('polling_creditos_tentativa', {
          paymentStatus,
          attempt,
          delayMs,
          maxAttempts,
          userId: userId ?? undefined,
          resumeId: resumeId ?? undefined,
          requestId,
        });
      },
      onUpdated: ({ attempt, maxAttempts }) => {
        if (!creditsUpdateDetectedRef.current) return;
        trackEvent('polling_creditos_atualizado_sucesso', {
          paymentStatus,
          attempt,
          maxAttempts,
          creditsAtual: useAuthStore.getState().credits,
          userId: userId ?? undefined,
          resumeId: resumeId ?? undefined,
          requestId,
        });
      },
      onUnauthorized: ({ attempt, maxAttempts }) => {
        trackEvent('polling_creditos_sessao_expirada', {
          paymentStatus,
          attempt,
          maxAttempts,
          userId: userId ?? undefined,
          resumeId: resumeId ?? undefined,
          requestId,
        });
      },
      onTimeout: () => {
        trackEvent('polling_creditos_timeout', {
          paymentStatus,
          userId: userId ?? undefined,
          resumeId: resumeId ?? undefined,
          requestId,
          maxAttempts: POLLING_MAX_ATTEMPTS,
        });
      },
      onStop: ({ reason, attempt, maxAttempts }) => {
        trackEvent('polling_creditos_encerrado', {
          reason,
          attempt,
          maxAttempts,
          paymentStatus,
          userId: userId ?? undefined,
          resumeId: resumeId ?? undefined,
          requestId,
        });
      },
    },
  );

  useEffect(() => {
    if (shouldShowProcessing && !processingBannerTrackedRef.current) {
      processingBannerTrackedRef.current = true;
      trackEvent('pagamento_processando_exibido', {
        paymentStatus,
        hasTimeout,
        userId: userId ?? undefined,
        resumeId: resumeId ?? undefined,
        requestId,
      });
      return;
    }

    if (!shouldShowProcessing) {
      processingBannerTrackedRef.current = false;
    }
  }, [hasTimeout, paymentStatus, requestId, resumeId, shouldShowProcessing, userId]);

  useEffect(() => {
    if (shouldShowProcessing && credits > previousCreditsRef.current) {
      toast.success('Pagamento aprovado! Seus creditos foram atualizados.');
      setShowSuccessBanner(true);
      clearCheckoutReturn();

      if (previousCreditsRef.current === 0) {
        setFsmState('NEW_GENERATION');
      }
    }
    previousCreditsRef.current = credits;
  }, [clearCheckoutReturn, credits, setFsmState, shouldShowProcessing]);

  useEffect(() => {
    if (paymentStatus === 'pending' || paymentStatus === 'success') {
      setShowSuccessBanner(false);
    }
    processingBannerTrackedRef.current = false;
  }, [paymentStatus, requestId]);

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const data = await appService.getConfig();
        setConfig(data);
      } catch (error) {
        console.error('Failed to load billing config', error);
      } finally {
        setIsLoading(false);
      }
    };
    void loadConfig();
  }, []);

  const handleCheckout = async (packageId: string) => {
    trackEvent('checkout_started', { packageId });
    setIsProcessing(packageId);
    try {
      const returnUrl = `${window.location.pathname}${window.location.search}`;
      const { initPoint } = await billingService.createCheckout(packageId, returnUrl);
      window.location.href = initPoint;
    } catch (error) {
      console.error('Checkout failed', error);
      toast.error('Falha ao iniciar checkout. Tente novamente.');
      setIsProcessing(null);
    }
  };

  const handleManualRefresh = () => {
    trackEvent('polling_creditos_atualizacao_manual', {
      paymentStatus,
      hasTimeout,
      requestId,
      userId: userId ?? undefined,
      resumeId: resumeId ?? undefined,
    });
    forceRetry();
  };

  if (isLoading) {
    return (
      <div className="flex h-[300px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-6 shadow-sm md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
            <Coins size={24} />
          </div>
          <div className="space-y-0.5">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Voce tem <span className="text-brand">{credits} {credits === 1 ? 'credito' : 'creditos'}</span>
            </h2>
            <p className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
              <Zap size={14} className="text-brand" />
              Use seus creditos para gerar novos curriculos otimizados.
            </p>
          </div>
        </div>
        <div>
          <Badge
            variant="outline"
            className="bg-green-500/5 px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-green-600 border-green-500/20"
          >
            Pronto para usar
          </Badge>
        </div>
      </div>

      {shouldShowProcessing && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-4 md:flex-row md:items-center">
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-yellow-600" />
            <div>
              <h4 className="font-semibold text-yellow-800 dark:text-yellow-500">Pagamento em processamento</h4>
              <p className="mt-1 text-sm text-yellow-700/80 dark:text-yellow-500/80">
                {hasTimeout
                  ? 'A confirmacao automatica excedeu o tempo esperado. Voce pode atualizar manualmente os creditos.'
                  : paymentStatus === 'success'
                    ? 'Pagamento confirmado. Estamos aplicando os creditos e atualizaremos esta tela automaticamente.'
                    : 'Aguardando confirmacao da instituicao financeira. Pagamentos via PIX podem levar alguns instantes.'}
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="whitespace-nowrap" onClick={handleManualRefresh}>
            Atualizar creditos
          </Button>
        </div>
      )}

      {showSuccessBanner && (
        <div className="flex items-start gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4">
          <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
          <div>
            <h4 className="font-semibold text-green-800 dark:text-green-500">Pagamento confirmado!</h4>
            <p className="mt-1 text-sm text-green-700/80 dark:text-green-500/80">
              Seus creditos ja estao disponiveis na sua conta.
            </p>
          </div>
        </div>
      )}

      <div className="space-y-2 text-center md:text-left">
        <h3 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          {hasResumeReady ? 'Adquira creditos para continuar' : 'Adquira creditos para gerar seu curriculo'}
        </h3>
        <p className="max-w-2xl text-base text-muted-foreground">
          Escolha um pacote. Cada credito gera 1 curriculo otimizado.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 pt-2 md:grid-cols-3">
        {packageEntries.map(([id, pkg]) => {
          const isPopular = id === 'pack_popular';

          return (
            <article
              key={id}
              className={`relative flex min-h-[430px] flex-col rounded-2xl border bg-card p-6 shadow-sm ${isPopular ? 'border-brand ring-1 ring-brand/30' : 'border-border'}`}
            >
              {isPopular && (
                <div className="absolute left-0 right-0 -top-3 flex justify-center">
                  <span className="rounded-full bg-brand px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-foreground shadow-sm">
                    Mais popular
                  </span>
                </div>
              )}

              <div className="mb-4">
                <h3 className="mb-1 text-xl font-bold text-foreground">{pkg.title}</h3>
                <p className="text-sm text-muted-foreground">Pagamento unico</p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-lg text-muted-foreground">R$</span>
                  <span className="text-5xl font-black tracking-tight text-foreground">{pkg.price}</span>
                </div>
                <Badge variant="secondary" className="mt-3 border-none bg-brand/10 text-brand">
                  {pkg.credits} {pkg.credits === 1 ? 'credito' : 'creditos'} inclusos
                </Badge>
                <p className="mt-4 text-sm font-medium text-muted-foreground">
                  Rende ate {pkg.credits} {pkg.credits === 1 ? 'curriculo' : 'curriculos'}.
                </p>
              </div>

              <div className="my-4 h-px w-full bg-border" />

              <div className="flex flex-1 flex-col">
                <ul className="mb-6 flex-1 space-y-2.5">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle className="mt-[2px] h-4 w-4 shrink-0 text-brand" />
                    <span className="text-sm leading-tight text-muted-foreground">{pkg.credits} creditos de geracao</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle className="mt-[2px] h-4 w-4 shrink-0 text-brand" />
                    <span className="text-sm leading-tight text-muted-foreground">Sem expiracao</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle className="mt-[2px] h-4 w-4 shrink-0 text-brand" />
                    <span className="text-sm leading-tight text-muted-foreground">Download em PDF incluido</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle className="mt-[2px] h-4 w-4 shrink-0 text-brand" />
                    <span className="text-sm leading-tight text-muted-foreground">Acesso a todos os modelos de curriculo</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle className="mt-[2px] h-4 w-4 shrink-0 text-brand" />
                    <span className="text-sm leading-tight text-muted-foreground">Geracao em PT-BR, EN e ES</span>
                  </li>
                </ul>

                <Button
                  type="button"
                  onClick={() => handleCheckout(id)}
                  disabled={!!isProcessing}
                  variant={isPopular ? 'brand' : 'outline'}
                  className="mt-auto h-11 w-full text-xs font-bold uppercase tracking-[0.14em]"
                >
                  {isProcessing === id ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <>
                      Adquirir creditos
                      {isPopular ? <ArrowRight size={14} className="ml-1" /> : null}
                    </>
                  )}
                </Button>
              </div>
            </article>
          );
        })}
      </div>

      <div className="border-t border-border pt-8">
        <BillingHistory />
      </div>

      <div className="flex flex-col items-center gap-3 border-t border-border pt-8">
        <div className="flex items-center gap-2 text-[11px] font-medium tracking-wide text-muted-foreground/60">
          <ShieldCheck size={16} className="text-brand/60" />
          Pagamento processado com seguranca via Mercado Pago
        </div>
      </div>
    </div>
  );
}
