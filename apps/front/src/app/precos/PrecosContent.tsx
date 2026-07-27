"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CheckCircle, Lock, MessageCircle, ShieldCheck, ArrowRight, Mail } from "lucide-react";
import { MICRO_SAAS_PRICE_LABEL, formatDynamicCurrency } from "@/lib/billing";
import { trackEvent } from "@/lib/analytics";
import { useSupportChannel } from "@/hooks/useSupportChannel";
import { getInstitutionalRoutePath } from "@/lib/seo/institutional-routes";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";
import PricingFaqSection from "./PricingFaqSection";

interface PricingContentLabels {
  titlePrefix: string;
  titleHighlight: string;
  subtitle: string;
  freePlanName: string;
  freePrice: string;
  freePriceNote: string;
  freeFeatures: string[];
  freeCta: string;
  paidBadge: string;
  paidPlanName: string;
  paidPriceNote: string;
  paidFeatures: string[];
  paidCta: string;
  guarantee: string;
  guaranteeStrong: string;
  guaranteeSuffix: string;
  supportPrefix: string;
  securePrefix: string;
  secureStrong: string;
}

const pricingLabels: Record<RouteUiLanguage, PricingContentLabels> = {
  pt: {
    titlePrefix: "Valores simples e",
    titleHighlight: "transparentes",
    subtitle:
      "Otimize seu currículo gratuitamente com inteligência artificial e decida se quer baixar o resultado completo por um valor único.",
    freePlanName: "Otimização & Preview",
    freePrice: "R$ 0",
    freePriceNote: "100% gratuito para testar",
    freeFeatures: [
      "Carregamento de currículo e descrição da vaga",
      "Otimização completa por inteligência artificial",
      "Visualização do preview em tempo real (Template Harvard)",
      "Análise de score ATS básico",
    ],
    freeCta: "Testar Gratuitamente",
    paidBadge: "Mais Escolhido",
    paidPlanName: "Download Completo",
    paidPriceNote: "Pagamento único por currículo",
    paidFeatures: [
      "Tudo do plano gratuito",
      "Download do PDF oficial em alta resolução",
      "Download da versão DOCX editável (Word)",
      "Relatório detalhado de Score ATS e palavras-chave",
      "Entrega rápida direto no seu e-mail",
    ],
    paidCta: "Começar Otimização",
    guarantee: "Garantia de",
    guaranteeStrong: "7 dias",
    guaranteeSuffix: "— reembolso total se não ficar satisfeito",
    supportPrefix: "Suporte via",
    securePrefix: "Pagamento",
    secureStrong: "seguro",
  },
  en: {
    titlePrefix: "Simple,",
    titleHighlight: "transparent pricing",
    subtitle:
      "Optimize your resume with AI for free and decide whether to download the complete result with a single payment.",
    freePlanName: "Optimization & Preview",
    freePrice: "$0",
    freePriceNote: "100% free to test",
    freeFeatures: [
      "Resume and job description upload",
      "Complete AI-powered optimization",
      "Real-time preview with the Harvard template",
      "Basic ATS score analysis",
    ],
    freeCta: "Try for Free",
    paidBadge: "Most Chosen",
    paidPlanName: "Complete Download",
    paidPriceNote: "One-time payment per resume",
    paidFeatures: [
      "Everything in the free plan",
      "High-resolution official PDF download",
      "Editable DOCX version for Word",
      "Detailed ATS score and keyword report",
      "Fast delivery straight to your email",
    ],
    paidCta: "Start Optimization",
    guarantee: "Guarantee of",
    guaranteeStrong: "7 days",
    guaranteeSuffix: "— full refund if you are not satisfied",
    supportPrefix: "Support via",
    securePrefix: "Secure",
    secureStrong: "payment",
  },
  es: {
    titlePrefix: "Precios simples y",
    titleHighlight: "transparentes",
    subtitle:
      "Optimiza tu currículum gratis con inteligencia artificial y decide si quieres descargar el resultado completo con un pago único.",
    freePlanName: "Optimización & Vista previa",
    freePrice: "USD 0,00",
    freePriceNote: "100% gratis para probar",
    freeFeatures: [
      "Carga de currículum y descripción de la vacante",
      "Optimización completa con inteligencia artificial",
      "Vista previa en tiempo real con la plantilla Harvard",
      "Análisis básico de puntuación ATS",
    ],
    freeCta: "Probar Gratis",
    paidBadge: "Más Elegido",
    paidPlanName: "Descarga Completa",
    paidPriceNote: "Pago único por currículum",
    paidFeatures: [
      "Todo lo incluido en el plan gratuito",
      "Descarga del PDF oficial en alta resolución",
      "Versión DOCX editable para Word",
      "Informe detallado de puntuación ATS y palabras clave",
      "Entrega rápida directo a tu correo",
    ],
    paidCta: "Comenzar Optimización",
    guarantee: "Garantía de",
    guaranteeStrong: "7 días",
    guaranteeSuffix: "— reembolso total si no quedas satisfecho",
    supportPrefix: "Soporte vía",
    securePrefix: "Pago",
    secureStrong: "seguro",
  },
};

function getPaidPriceLabel(locale: RouteUiLanguage): string {
  if (locale === "pt") return MICRO_SAAS_PRICE_LABEL;
  return formatDynamicCurrency("US", locale);
}

export default function PrecosContent({ locale = "pt" }: { locale?: RouteUiLanguage }) {
  const support = useSupportChannel(locale);
  const content = pricingLabels[locale];
  const paidPriceLabel = getPaidPriceLabel(locale);
  const refundHref = getInstitutionalRoutePath("reembolso", locale);

  useEffect(() => {
    trackEvent("visualizou_precos_page", { page_location: "pricing-page" });
  }, []);

  return (
    <>
      {/* Hero */}
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
          {content.titlePrefix}{" "}
          <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">{content.titleHighlight}</span>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-base text-muted-foreground">
          {content.subtitle}
        </p>
      </div>

      {/* Pricing Cards Grid */}
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12 items-stretch pt-4 mb-16">
        
        {/* Card 1: Free Preview */}
        <article className="relative flex flex-col rounded-2xl border border-border/70 bg-card/80 p-6 md:p-8 shadow-sm transition-transform hover:-translate-y-1">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {content.freePlanName}
          </p>
          
          <div className="mt-4">
            <p className="text-4xl md:text-5xl font-black tracking-tight text-foreground">
              {content.freePrice}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {content.freePriceNote}
            </p>
          </div>

          <div className="my-6 h-px w-full bg-border" />

          <ul className="mb-8 flex-1 space-y-4">
            {content.freeFeatures.map((feature) => (
              <li key={feature} className="flex items-start gap-3">
                <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span className="text-sm text-foreground/80">{feature}</span>
              </li>
            ))}
          </ul>

          <Link
            href="/canvas"
            onClick={() => trackEvent("clicou_comprar", { click_location: "pricing-page", plan: "gratis" })}
            className="mt-auto inline-flex h-12 w-full items-center justify-center rounded-xl border border-border bg-background text-foreground hover:bg-muted text-sm font-bold uppercase tracking-wide transition-all shadow-sm"
          >
            {content.freeCta}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </article>

        {/* Card 2: Paid Download */}
        <article className="relative flex flex-col rounded-2xl border border-amber-400 bg-card shadow-lg ring-2 ring-amber-300/60 z-10 p-6 md:p-8 transition-transform hover:-translate-y-1">
          <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap rounded-full bg-amber-400 text-amber-950 px-4 py-1 text-[11px] font-extrabold uppercase tracking-widest shadow-sm">
            {content.paidBadge}
          </span>

          <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mt-2">
            {content.paidPlanName}
          </p>
          
          <div className="mt-4">
            <p className="text-4xl md:text-5xl font-black tracking-tight text-foreground">
              {paidPriceLabel}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {content.paidPriceNote}
            </p>
          </div>

          <div className="my-6 h-px w-full bg-border" />

          <ul className="mb-8 flex-1 space-y-4">
            {content.paidFeatures.map((feature, index) => (
              <li key={feature} className="flex items-start gap-3">
                <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                <span className={index === 0 ? "text-sm text-foreground/80 font-medium" : "text-sm text-foreground/80"}>{feature}</span>
              </li>
            ))}
          </ul>

          <Link
            href="/canvas"
            onClick={() => trackEvent("clicou_comprar", { click_location: "pricing-page", plan: "pago" })}
            className="mt-auto inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-bold uppercase tracking-wide transition-all shadow-md hover:shadow-lg"
          >
            {content.paidCta}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </article>

      </div>

      {/* Trust Bar */}
      <div className="flex flex-col items-center justify-center gap-6 rounded-xl border border-border/60 bg-card/60 px-6 py-6 sm:flex-row sm:gap-10">
        <Link
          href={refundHref}
          className="flex items-center gap-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ShieldCheck className="h-5 w-5 text-primary" />
          <span>{content.guarantee} <strong className="font-semibold text-foreground">{content.guaranteeStrong}</strong> {content.guaranteeSuffix}</span>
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
          <span>{content.supportPrefix} <strong className="font-semibold text-foreground">{support.label}</strong></span>
        </a>

        <span className="hidden h-4 w-px bg-border sm:block" aria-hidden />

        <span className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <Lock className="h-5 w-5 text-muted-foreground" />
          <span>{content.securePrefix} <strong className="font-semibold text-foreground">{content.secureStrong}</strong></span>
        </span>
      </div>

      {/* FAQ */}
      <PricingFaqSection locale={locale} />
    </>
  );
}
