"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { CheckCircle, Lock, MessageCircle, ShieldCheck, ArrowRight } from "lucide-react";
import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";
import { SUPPORT_WHATSAPP_URL } from "@/lib/constants";
import { trackEvent } from "@/lib/analytics";
import { useUtmParams } from "@/hooks/useUtmParams";

export default function PricingSection() {
  const hasTrackedRef = useRef(false);
  const { buildCanvasUrl } = useUtmParams();

  useEffect(() => {
    if (!hasTrackedRef.current) {
      trackEvent("visualizou_precos_landing", { page_location: "landing-page" });
      hasTrackedRef.current = true;
    }
  }, []);

  return (
    <section className="relative overflow-hidden py-24 md:py-32 bg-slate-50/50 dark:bg-slate-950/50">
      <div className="absolute inset-0 bg-grid-slate-200/50 dark:bg-grid-slate-800/25 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:[mask-image:linear-gradient(0deg,rgba(0,0,0,1),rgba(0,0,0,0.4))]" />
      
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center max-w-3xl mx-auto">
          <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
            Sem assinatura.{' '}
            <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">Pague só se gostar.</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            Teste grátis, veja o resultado e só pague quando quiser baixar.
          </p>
        </div>

        {/* Pricing Grid */}
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12 items-stretch">
          
          {/* Card 1: Free Preview */}
          <article className="relative flex flex-col rounded-2xl border border-border/70 bg-card/80 p-6 md:p-8 shadow-sm transition-transform hover:-translate-y-1">
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Etapa 1 — Gratuito
            </p>
            
            <div className="mt-4">
              <p className="text-4xl md:text-5xl font-black tracking-tight text-foreground">
                R$ 0
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                100% gratuito para testar
              </p>
            </div>

            <div className="my-6 h-px w-full bg-border" />

            <ul className="mb-8 flex-1 space-y-4">
              <li className="flex items-start gap-3">
                <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span className="text-sm text-foreground/80">Carregamento de currículo e descrição da vaga</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span className="text-sm text-foreground/80">Otimização completa por inteligência artificial</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span className="text-sm text-foreground/80">Visualização do preview em tempo real (Template Harvard)</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span className="text-sm text-foreground/80">Análise de score ATS básico</span>
              </li>
            </ul>

            <Link
              href={buildCanvasUrl()}
              onClick={() => trackEvent("clicou_comprar", { click_location: "landing-page_pricing", plan: "gratis" })}
              className="mt-auto inline-flex h-12 w-full items-center justify-center rounded-xl border border-border bg-background text-foreground hover:bg-muted text-sm font-bold uppercase tracking-wide transition-all shadow-sm"
            >
              Testar Gratuitamente
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </article>

          {/* Card 2: Paid Download */}
          <article className="relative flex flex-col rounded-2xl border border-amber-400 bg-card shadow-lg ring-2 ring-amber-300/60 z-10 p-6 md:p-8 transition-transform hover:-translate-y-1">
            <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap rounded-full bg-amber-400 text-amber-950 px-4 py-1 text-[11px] font-extrabold uppercase tracking-widest shadow-sm">
              Pagamento Único
            </span>

            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mt-2">
              Etapa 2 — Download Completo
            </p>
            
            <div className="mt-4">
              <p className="text-4xl md:text-5xl font-black tracking-tight text-foreground">
                {MICRO_SAAS_PRICE_LABEL}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Pagamento único por currículo
              </p>
            </div>

            <div className="my-6 h-px w-full bg-border" />

            <ul className="mb-8 flex-1 space-y-4">
              <li className="flex items-start gap-3">
                <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                <span className="text-sm text-foreground/80 font-medium">Tudo do plano gratuito</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                <span className="text-sm text-foreground/80">Download do PDF oficial em alta resolução</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                <span className="text-sm text-foreground/80">Download da versão DOCX editável (Word)</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                <span className="text-sm text-foreground/80">Relatório detalhado de Score ATS e palavras-chave</span>
              </li>
              {/* <li className="flex items-start gap-3">
                <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                <span className="text-sm text-foreground/80">Dicas personalizadas de pontos fortes para a entrevista</span>
              </li> */}
              <li className="flex items-start gap-3">
                <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                <span className="text-sm text-foreground/80">Entrega rápida direto no seu e-mail</span>
              </li>
            </ul>

            <Link
              href={buildCanvasUrl()}
              onClick={() => trackEvent("clicou_comprar", { click_location: "landing-page_pricing", plan: "pago" })}
              className="mt-auto inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-bold uppercase tracking-wide transition-all shadow-md hover:shadow-lg"
            >
              Começar Otimização
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>

            <p className="mt-3 text-center text-[11px] text-amber-500 leading-relaxed font-medium">
              {MICRO_SAAS_PRICE_LABEL} não é um custo, é um investimento que se paga no primeiro dia de trabalho. Acelerar sua contratação em um dia já economiza semanas de busca.
            </p>
          </article>

        </div>

        {/* Trust Bar */}
        <div className="mx-auto mt-16 max-w-4xl">
          <div className="flex flex-col items-center justify-center gap-6 rounded-2xl border border-border/60 bg-card/60 px-8 py-6 md:flex-row md:gap-12">
            <Link
              href="/reembolso"
              className="group flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 transition-colors group-hover:bg-primary/20">
                <ShieldCheck className="h-5 w-5 text-primary" />
              </div>
              <span>Garantia de <strong className="font-semibold text-foreground">7 dias</strong></span>
            </Link>

            <span className="hidden h-8 w-px bg-border md:block" aria-hidden />

            <a
              href={SUPPORT_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366]/10 transition-colors group-hover:bg-[#25D366]/20">
                <MessageCircle className="h-5 w-5 text-[#25D366]" />
              </div>
              <span>Suporte via <strong className="font-semibold text-foreground">WhatsApp</strong></span>
            </a>

            <span className="hidden h-8 w-px bg-border md:block" aria-hidden />

            <span className="flex items-center gap-3 text-sm text-muted-foreground">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                <Lock className="h-5 w-5 text-foreground/70" />
              </div>
              <span>Pagamento <strong className="font-semibold text-foreground">seguro</strong></span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
