'use client';

import { useEffect, useState, useRef } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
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

export function PaywallState() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const credits = useAuthStore((s) => s.credits);
  const userId = useAuthStore((s) => s.user?.id);
  const fetchCredits = useAuthStore((s) => s.fetchCredits);
  const resumeId = useCurriculosFlowStore((s) => s.resumeId);
  const setFsmState = useCurriculosFlowStore((s) => s.setFsmState);
  
  useEffect(() => {
    trackEvent('paywall_view');
  }, []);

  const [config, setConfig] = useState<AppConfigResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);
  const previousCreditsRef = useRef(credits);
  const pendingBannerTrackedRef = useRef(false);

  const hasResumeReady = !!resumeId;
  const packageEntries = config?.billingPackages ? Object.entries(config.billingPackages) : [];

  // Lógica para capturar o parâmetro da URL
  useEffect(() => {
    const status = searchParams.get('payment_status');
    if (status) {
      setPaymentStatus(status);
      router.replace(pathname, { scroll: false });
    }
  }, [searchParams, router, pathname]);

  // Polling para atualizar créditos (útil para pagamentos assíncronos como PIX)
  const { hasTimeout, reset: forceRetry } = usePolling(
    async () => {
      await fetchCredits();
    },
    {
      enabled: paymentStatus === 'pending' || paymentStatus === 'success',
      strategy: [0, 5000, 10000, 20000, 30000, 60000],
      maxAttempts: 12, // Timeout around ~10 mins max overall, or just 12 attempts
      onStart: () => {
        trackEvent('polling_creditos_iniciado', {
          paymentStatus,
          userId: userId ?? undefined,
          resumeId: resumeId ?? undefined,
          requestId: searchParams.get('request_id') ?? undefined,
          maxAttempts: 12,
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
          requestId: searchParams.get('request_id') ?? undefined,
        });
      },
      onUpdated: ({ attempt, delayMs, maxAttempts }) => {
        trackEvent('polling_creditos_atualizado', {
          paymentStatus,
          attempt,
          delayMs,
          maxAttempts,
          creditsAtual: useAuthStore.getState().credits,
          userId: userId ?? undefined,
          resumeId: resumeId ?? undefined,
          requestId: searchParams.get('request_id') ?? undefined,
        });
      },
      onTimeout: () => {
        trackEvent('polling_creditos_timeout', {
          paymentStatus,
          userId: userId ?? undefined,
          resumeId: resumeId ?? undefined,
          requestId: searchParams.get('request_id') ?? undefined,
          maxAttempts: 12,
        });
      },
    }
  );

  useEffect(() => {
    if (paymentStatus === 'pending' && !pendingBannerTrackedRef.current) {
      pendingBannerTrackedRef.current = true;
      trackEvent('pagamento_processando_exibido', {
        hasTimeout,
        userId: userId ?? undefined,
        resumeId: resumeId ?? undefined,
        requestId: searchParams.get('request_id') ?? undefined,
      });
      return;
    }

    if (paymentStatus !== 'pending') {
      pendingBannerTrackedRef.current = false;
    }
  }, [hasTimeout, paymentStatus, resumeId, searchParams, userId]);

  // Verifica se os créditos aumentaram durante o polling
  useEffect(() => {
    if (credits > previousCreditsRef.current) {
      toast.success('Pagamento aprovado! Seus créditos foram atualizados.');
      setPaymentStatus('success');
      
      // Se estava zerado e agora tem crédito, destrava a tela voltando pro fluxo
      if (previousCreditsRef.current === 0) {
        setFsmState('NEW_GENERATION');
      }
    }
    previousCreditsRef.current = credits;
  }, [credits, setFsmState]);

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
    loadConfig();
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

  if (isLoading) {
    return (
      <div className="flex h-[300px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-in fade-in duration-500 pb-10">
      
      {/* 1. Contexto de créditos */}
      <div className="flex flex-col md:flex-row md:items-center justify-between p-6 rounded-xl bg-card border border-border gap-4 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-brand/10 flex items-center justify-center text-brand shrink-0">
            <Coins size={24} />
          </div>
          <div className="space-y-0.5">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Você tem <span className="text-brand">{credits} {credits === 1 ? 'crédito' : 'créditos'}</span>
            </h2>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 font-medium">
              <Zap size={14} className="text-brand" />
              Use seus créditos para gerar novos currículos otimizados.
            </p>
          </div>
        </div>
        <div>
          <Badge variant="outline" className="bg-green-500/5 border-green-500/20 text-green-600 px-4 py-1.5 font-bold uppercase tracking-wider text-[10px]">
            Pronto para usar
          </Badge>
        </div>
      </div>

      {/* Banner de Pagamento Pendente / Sucesso */}
      {paymentStatus === 'pending' && (
        <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-yellow-800 dark:text-yellow-500">Pagamento em processamento</h4>
              <p className="text-sm text-yellow-700/80 dark:text-yellow-500/80 mt-1">
                {hasTimeout 
                  ? 'Aguardando confirmação. O tempo de checagem automática excedeu, mas você pode atualizar manualmente.'
                  : 'Aguardando a confirmação da instituição financeira. Pagamentos via PIX podem levar alguns instantes. Esta tela será atualizada automaticamente assim que o pagamento for aprovado.'}
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="whitespace-nowrap" onClick={() => { forceRetry(); void fetchCredits(); }}>
            Atualizar status
          </Button>
        </div>
      )}

      {paymentStatus === 'success' && (
        <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-green-800 dark:text-green-500">Pagamento confirmado!</h4>
            <p className="text-sm text-green-700/80 dark:text-green-500/80 mt-1">
              Seus créditos já estão disponíveis na sua conta.
            </p>
          </div>
        </div>
      )}

      {/* 2. Mensagem de Ação Direta */}
      <div className="text-center md:text-left space-y-2">
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
          {hasResumeReady ? 'Adquira créditos para continuar' : 'Adquira créditos para gerar seu currículo'}
        </h3>
        <p className="text-muted-foreground text-base max-w-2xl">
          Escolha um pacote. Cada crédito gera 1 currículo otimizado.
        </p>
      </div>

      {/* 3. Cards de créditos */}
      <div className="grid grid-cols-1 gap-6 pt-2 md:grid-cols-3">
        {packageEntries.map(([id, pkg]) => {
          const isPopular = id === 'pack_popular';

          return (
            <article
              key={id}
              className={`relative flex min-h-[430px] flex-col rounded-2xl border bg-card p-6 shadow-sm ${isPopular
                  ? 'border-brand ring-1 ring-brand/30'
                  : 'border-border'
                }`}
            >
              {isPopular && (
                <div className="absolute -top-3 left-0 right-0 flex justify-center">
                  <span className="rounded-full bg-brand px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-foreground shadow-sm">
                    Mais popular
                  </span>
                </div>
              )}

              <div className="mb-4">
                <h3 className="mb-1 text-xl font-bold text-foreground">{pkg.title}</h3>
                <p className="text-sm text-muted-foreground">Pagamento único</p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-lg text-muted-foreground">R$</span>
                  <span className="text-5xl font-black tracking-tight text-foreground">{pkg.price}</span>
                </div>
                <Badge variant="secondary" className="mt-3 border-none bg-brand/10 text-brand">
                  {pkg.credits} {pkg.credits === 1 ? 'crédito' : 'créditos'} inclusos
                </Badge>
                <p className="mt-4 text-sm font-medium text-muted-foreground">
                  Rende até {pkg.credits} {pkg.credits === 1 ? 'currículo' : 'currículos'}.
                </p>
              </div>

              <div className="my-4 h-px w-full bg-border" />

              <div className="flex flex-1 flex-col">
                <ul className="mb-6 flex-1 space-y-2.5">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-brand shrink-0 mt-[2px]" />
                    <span className="text-sm leading-tight text-muted-foreground">
                      {pkg.credits} créditos de geração
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-brand shrink-0 mt-[2px]" />
                    <span className="text-sm leading-tight text-muted-foreground">Sem expiração</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-brand shrink-0 mt-[2px]" />
                    <span className="text-sm leading-tight text-muted-foreground">Download em PDF incluído</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-brand shrink-0 mt-[2px]" />
                    <span className="text-sm leading-tight text-muted-foreground">Acesso a todos os modelos de currículo</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-brand shrink-0 mt-[2px]" />
                    <span className="text-sm leading-tight text-muted-foreground">Geração em PT-BR, EN e ES</span>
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
                      Adquirir créditos
                      {isPopular ? <ArrowRight size={14} className="ml-1" /> : null}
                    </>
                  )}
                </Button>
              </div>
            </article>
          );
        })}
      </div>

      {/* 4. Histórico de faturamento */}
      <div className="pt-8 border-t border-border">
        <BillingHistory />
      </div>

      {/* 5. Rodapé Limpo */}
      <div className="flex flex-col items-center gap-3 pt-8 border-t border-border">
        <div className="flex items-center gap-2 text-muted-foreground/60 text-[11px] font-medium tracking-wide">
          <ShieldCheck size={16} className="text-brand/60" />
          Pagamento processado com segurança via Mercado Pago
        </div>
      </div>
    </div>
  );
}
