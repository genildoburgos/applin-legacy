'use client';

import { useEffect, useState, useRef } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { usePolling } from '@/hooks/usePolling';
import { appService } from '@/services/app.service';
import { billingService } from '@/services/billing.service';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Coins, Loader2, Zap, ArrowRight, ShieldCheck, Clock } from 'lucide-react';
import { AppConfigResponse } from '@/types';
import { motion } from 'framer-motion';
import { toast } from '@/store/toastStore';
import { BillingHistory } from './BillingHistory';

export function PaywallState() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const credits = useAuthStore((s) => s.credits);
  const fetchCredits = useAuthStore((s) => s.fetchCredits);
  const resumeId = useCurriculosFlowStore((s) => s.resumeId);
  const setFsmState = useCurriculosFlowStore((s) => s.setFsmState);
  const [config, setConfig] = useState<AppConfigResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);
  const previousCreditsRef = useRef(credits);

  const hasResumeReady = !!resumeId;

  // Lógica para capturar o parâmetro da URL
  useEffect(() => {
    const status = searchParams.get('payment_status');
    if (status) {
      setPaymentStatus(status);
      router.replace(pathname, { scroll: false });
    }
  }, [searchParams, router, pathname]);

  // Polling para atualizar créditos (útil para pagamentos assíncronos como PIX)
  usePolling(() => {
    void fetchCredits().catch(() => {
      // No-op: store already logs fetch errors.
    });
  }, 5000);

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
        <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl flex items-start gap-3">
          <Clock className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-yellow-800 dark:text-yellow-500">Pagamento em processamento</h4>
            <p className="text-sm text-yellow-700/80 dark:text-yellow-500/80 mt-1">
              Aguardando a confirmação da instituição financeira. Pagamentos via PIX podem levar alguns instantes.
              Esta tela será atualizada automaticamente assim que o pagamento for aprovado.
            </p>
          </div>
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
          Adquira créditos para gerar versões adaptadas do seu currículo com inteligência artificial.
        </p>
      </div>

      {/* 3. Cards de créditos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
        {config?.billingPackages && Object.entries(config.billingPackages).map(([id, pkg]) => {
          const isPopular = id === 'pack_popular';
          
          return (
            <motion.div
              key={id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`relative flex flex-col rounded-2xl p-8 transition-all duration-300 min-h-[480px] ${isPopular
                  ? 'border-2 border-brand md:scale-105 z-10 shadow-xl bg-card'
                  : 'border border-border bg-card shadow-sm'
                }`}
            >
              {isPopular && (
                <div className="absolute -top-3 left-0 right-0 flex justify-center">
                  <span className="px-3 py-0.5 text-[9px] font-bold uppercase tracking-[0.2em] rounded-lg whitespace-nowrap bg-brand text-brand-foreground shadow-sm">
                    O MAIS POPULAR
                  </span>
                </div>
              )}
              
              <div className="mb-4">
                <h3 className="text-lg font-bold text-foreground mb-1 uppercase tracking-wide">{pkg.title}</h3>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-lg text-muted-foreground">R$</span>
                  <span className="text-5xl font-bold text-foreground">{pkg.price}</span>
                  <span className="text-muted-foreground text-xs ml-1 font-medium">/único</span>
                </div>
                <Badge variant="secondary" className="mt-3 bg-brand/10 text-brand border-none font-bold text-[10px]">
                  {pkg.credits} {pkg.credits === 1 ? 'crédito' : 'créditos'}
                </Badge>
                <p className="text-muted-foreground mt-4 text-sm leading-relaxed font-medium min-h-[32px]">
                   ≈ {pkg.credits} {pkg.credits === 1 ? 'currículo completo' : 'currículos completos'}
                </p>
              </div>

              {/* Subtle Horizontal Divider */}
              <div className="w-full h-[1px] bg-border my-4" />

              <div className="flex-1 flex flex-col">
                <ul className="flex-1 space-y-3 mb-8">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-brand shrink-0 mt-[2px]" />
                    <span className="text-muted-foreground text-sm leading-tight flex-1 font-medium">
                      {pkg.credits} créditos de geração
                     </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                     <CheckCircle className="w-4 h-4 text-brand shrink-0 mt-[2px]" />
                     <span className="text-muted-foreground text-sm leading-tight flex-1 font-medium">Sem expiração</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                     <CheckCircle className="w-4 h-4 text-brand shrink-0 mt-[2px]" />
                     <span className="text-muted-foreground text-sm leading-tight flex-1 font-medium">Geração e download ilimitado</span>
                    </li>
                </ul>

                <button 
                  onClick={() => handleCheckout(id)} 
                  disabled={!!isProcessing}
                  className={`mt-auto w-full py-4 rounded-lg font-bold text-[10px] uppercase tracking-[0.2em] transition-all duration-300 flex items-center justify-center gap-2 ${isPopular
                      ? 'bg-brand text-brand-foreground hover:opacity-90 shadow-md'
                      : 'border border-border text-foreground hover:bg-muted'
                    }`}
                >
                  {isProcessing === id ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <>
                      {'Adquirir créditos'}
                      <ArrowRight size={14} className={isPopular ? 'ml-1' : 'hidden'} />
                    </>
                  )}
                </button>
              </div>
            </motion.div>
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
