"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CheckCircle, Lock, MessageCircle, ShieldCheck, ArrowRight, Mail } from "lucide-react";
import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";
import { trackEvent } from "@/lib/analytics";
import { useSupportChannel } from "@/hooks/useSupportChannel";
import PricingFaqSection from "./PricingFaqSection";

export default function PrecosContent() {
  const support = useSupportChannel();

  useEffect(() => {
    trackEvent("visualizou_precos_page", { page_location: "pricing-page" });
  }, []);

  return (
    <>
      {/* Hero */}
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
          Valores simples e{' '}
          <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">transparentes</span>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-base text-muted-foreground">
          Otimize seu currículo gratuitamente com inteligência artificial e decida se quer baixar o resultado completo por um valor único.
        </p>
      </div>

      {/* Pricing Cards Grid */}
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12 items-stretch pt-4 mb-16">
        
        {/* Card 1: Free Preview */}
        <article className="relative flex flex-col rounded-2xl border border-border/70 bg-card/80 p-6 md:p-8 shadow-sm transition-transform hover:-translate-y-1">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Otimização & Preview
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
            href="/canvas"
            onClick={() => trackEvent("clicou_comprar", { click_location: "pricing-page", plan: "gratis" })}
            className="mt-auto inline-flex h-12 w-full items-center justify-center rounded-xl border border-border bg-background text-foreground hover:bg-muted text-sm font-bold uppercase tracking-wide transition-all shadow-sm"
          >
            Testar Gratuitamente
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </article>

        {/* Card 2: Paid Download */}
        <article className="relative flex flex-col rounded-2xl border border-amber-400 bg-card shadow-lg ring-2 ring-amber-300/60 z-10 p-6 md:p-8 transition-transform hover:-translate-y-1">
          <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap rounded-full bg-amber-400 text-amber-950 px-4 py-1 text-[11px] font-extrabold uppercase tracking-widest shadow-sm">
            Mais Escolhido
          </span>

          <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mt-2">
            Download Completo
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
            href="/canvas"
            onClick={() => trackEvent("clicou_comprar", { click_location: "pricing-page", plan: "pago" })}
            className="mt-auto inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-bold uppercase tracking-wide transition-all shadow-md hover:shadow-lg"
          >
            Começar Otimização
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </article>

      </div>

      {/* Trust Bar */}
      <div className="flex flex-col items-center justify-center gap-6 rounded-xl border border-border/60 bg-card/60 px-6 py-6 sm:flex-row sm:gap-10">
        <Link
          href="/reembolso"
          className="flex items-center gap-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ShieldCheck className="h-5 w-5 text-primary" />
          <span>Garantia de <strong className="font-semibold text-foreground">7 dias</strong> — reembolso total se não ficar satisfeito</span>
        </Link>

        <span className="hidden h-4 w-px bg-border sm:block" aria-hidden />

        <a
          href={support.link}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          {support.type === 'whatsapp' ? (
            <MessageCircle className="h-5 w-5 text-[#25D366]" />
          ) : (
            <Mail className="h-5 w-5 text-info" />
          )}
          <span>Suporte via <strong className="font-semibold text-foreground">{support.label}</strong></span>
        </a>

        <span className="hidden h-4 w-px bg-border sm:block" aria-hidden />

        <span className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <Lock className="h-5 w-5 text-muted-foreground" />
          <span>Pagamento <strong className="font-semibold text-foreground">seguro</strong></span>
        </span>
      </div>

      {/* FAQ */}
      <PricingFaqSection />
    </>
  );
}
