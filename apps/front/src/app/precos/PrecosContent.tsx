"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CheckCircle, Loader2, Lock, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { SUPPORT_WHATSAPP_URL } from "@/lib/constants";
import { useBillingCatalog } from "@/hooks/useBillingCatalog";
import { useIntegratedCheckout } from "@/hooks/useIntegratedCheckout";
import { IntegratedCheckoutSheet } from "@/components/billing/IntegratedCheckoutSheet";
import { BillingOffer, formatCurrency } from "@/lib/billing";
import { trackEvent } from "@/lib/analytics";
import PricingFaqSection from "./PricingFaqSection";

function selectDisplayedOffers(offers: BillingOffer[]): BillingOffer[] {
  const paidOffers = offers
    .filter((offer) => offer.credits >= 1)
    .sort((a, b) => a.credits - b.credits);

  const preferredCredits = [1, 3, 10, 20];
  const preferredOffers = preferredCredits
    .map((credits) => paidOffers.find((offer) => offer.credits === credits))
    .filter((offer): offer is BillingOffer => Boolean(offer));

  if (preferredOffers.length >= 4) {
    return preferredOffers.slice(0, 4);
  }

  const remainingOffers = paidOffers.filter(
    (offer) => !preferredCredits.includes(offer.credits),
  );

  return [...preferredOffers, ...remainingOffers].slice(0, 4);
}

function getPlanHighlights(credits: number): string[] {
  const firstLine =
    credits === 1
      ? "1 currículo adaptado para uma vaga"
      : `${credits} currículos adaptados para vagas`;

  return [
    firstLine,
    "Revisão e edição antes de exportar o PDF",
    "Análise de compatibilidade com ATS Score",
    "Relatório com palavras-chave e pontos para entrevista",
    credits >= 10 ? "Melhor custo por candidatura" : "Válido por 30 dias",
  ];
}

type CardEmphasis = "primary" | "secondary" | "neutral";

function getCardEmphasis(credits: number): CardEmphasis {
  if (credits === 3) return "primary";
  if (credits === 10) return "secondary";
  return "neutral";
}

function getCardBadge(credits: number): string | null {
  if (credits === 3) return "Mais escolhido";
  if (credits === 10) return "Melhor custo-benefício";
  if (credits === 20) return "Busca intensiva";
  return null;
}

interface PackageCardProps {
  offer: BillingOffer;
  emphasis: CardEmphasis;
  badge: string | null;
  isProcessing: boolean;
  onBuy: (packageId: string) => void;
}

function PackageCard({ offer, emphasis, badge, isProcessing, onBuy }: PackageCardProps) {
  const isPrimary = emphasis === "primary";
  const isSecondary = emphasis === "secondary";

  return (
    <article
      className={`relative flex flex-col rounded-lg border p-7 ${
        isPrimary
          ? "border-amber-400 bg-card shadow-md ring-2 ring-amber-300/60"
          : isSecondary
            ? "border-primary/45 bg-card shadow-sm ring-1 ring-primary/25"
            : "border-border/70 bg-card/80"
      }`}
    >
      {badge && (
        <span
          className={`absolute -top-3 left-4 z-10 overflow-hidden text-ellipsis whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide shadow-sm ${
            offer.discountPercent > 0 ? "max-w-[calc(100%-5rem)]" : "max-w-[calc(100%-2rem)]"
          } ${
            isPrimary
              ? "bg-amber-400 text-amber-950"
              : isSecondary
                ? "border border-primary/35 bg-background text-foreground"
                : "border border-border bg-background text-foreground"
          }`}
        >
          {badge}
        </span>
      )}

      {offer.discountPercent > 0 && (
        <span className="absolute -top-3 right-4 rounded-full bg-green-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
          -{offer.discountPercent}%
        </span>
      )}

      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {offer.title}
      </p>

      <p className="mt-3 text-4xl font-black tracking-tight text-foreground">
        {formatCurrency(offer.price)}
      </p>

      <p className="mt-1 text-xs text-muted-foreground">
        {formatCurrency(offer.unitPrice)} por currículo
      </p>

      <div className="my-5 h-px w-full bg-border" />

      <ul className="mb-6 flex-1 space-y-3">
        {getPlanHighlights(offer.credits).map((h) => (
          <li key={h} className="flex items-start gap-2.5">
            <CheckCircle className={`mt-0.5 h-4 w-4 shrink-0 ${isPrimary ? "text-amber-500" : "text-primary"}`} />
            <span className="text-sm text-muted-foreground">{h}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => onBuy(offer.id)}
        disabled={isProcessing}
        className={`mt-auto inline-flex h-11 w-full items-center justify-center rounded-md px-4 text-xs font-bold uppercase tracking-wide transition-colors disabled:opacity-60 ${
          isPrimary
            ? "bg-primary text-primary-foreground hover:bg-primary/90"
            : isSecondary
              ? "border border-primary/40 bg-primary/5 text-primary hover:bg-primary/10"
              : "border border-border bg-background text-foreground hover:bg-muted/40"
        }`}
      >
        {isProcessing ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          `Comprar ${offer.credits} ${offer.credits === 1 ? "crédito" : "créditos"}`
        )}
      </button>
    </article>
  );
}

export default function PrecosContent() {
  const { offers, isLoading, error } = useBillingCatalog();
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    checkoutUrl,
    preferenceId,
    isProcessingPackage,
    startCheckout,
  } = useIntegratedCheckout();

  const paidOffers = selectDisplayedOffers(offers);

  const handleBuyClick = (packageId: string) => {
    trackEvent("clicou_comprar", { source: "pricing-page", packageId });
    void startCheckout(packageId, { source: "pricing-page", returnUrl: "/precos" });
  };

  useEffect(() => {
    trackEvent("visualizou_precos_page", { source: "pricing-page" });
  }, []);

  return (
    <>
      {/* Hero */}
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
          Preços
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-base text-muted-foreground">
          Cada crédito inclui currículo adaptado, revisão final e análise ATS para você
          aplicar com mais segurança.
        </p>
      </div>

      {/* Free CTA */}
      <div className="mb-10 flex flex-col items-center justify-between gap-4 rounded-xl border border-primary/30 bg-primary/5 px-6 py-5 sm:flex-row">
        <div className="flex items-center gap-3">
          <Sparkles className="h-5 w-5 text-primary" />
          <div>
            <p className="text-sm font-semibold text-foreground">
              Primeiro currículo grátis
            </p>
            <p className="text-sm text-muted-foreground">
              Crie sua conta e gere 1 currículo + análise completa sem pagar nada.
            </p>
          </div>
        </div>
        <Link
          href="/cadastro"
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-md bg-primary px-5 text-xs font-bold uppercase tracking-wide text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Começar grátis
        </Link>
      </div>

      {/* Package Grid */}
      {isLoading ? (
        <div className="flex h-48 items-center justify-center rounded-lg border border-border/70 bg-card/50">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">Carregando pacotes...</span>
        </div>
      ) : error ? (
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-5 text-sm text-destructive">
          {error}
        </div>
      ) : (
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {paidOffers.map((offer) => (
            <PackageCard
              key={offer.id}
              offer={offer}
              emphasis={getCardEmphasis(offer.credits)}
              badge={getCardBadge(offer.credits)}
              isProcessing={isProcessingPackage === offer.id}
              onBuy={handleBuyClick}
            />
          ))}
        </div>
      )}

      {/* Trust Bar */}
      <div className="mt-10 flex flex-col items-center justify-center gap-6 rounded-xl border border-border/60 bg-card/60 px-6 py-6 sm:flex-row sm:gap-10">
        <Link
          href="/reembolso"
          className="flex items-center gap-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ShieldCheck className="h-5 w-5 text-primary" />
          <span>Garantia de <strong className="font-semibold text-foreground">7 dias</strong></span>
        </Link>

        <span className="hidden h-4 w-px bg-border sm:block" aria-hidden />

        <a
          href={SUPPORT_WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <MessageCircle className="h-5 w-5 text-[#25D366]" />
          <span>Suporte via <strong className="font-semibold text-foreground">WhatsApp</strong></span>
        </a>

        <span className="hidden h-4 w-px bg-border sm:block" aria-hidden />

        <span className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <Lock className="h-5 w-5 text-muted-foreground" />
          <span>Pagamento <strong className="font-semibold text-foreground">seguro</strong></span>
        </span>
      </div>

      {/* FAQ */}
      <PricingFaqSection />

      {/* Checkout Sheet */}
      <IntegratedCheckoutSheet
        open={isCheckoutOpen}
        onOpenChange={setIsCheckoutOpen}
        checkoutUrl={checkoutUrl}
        preferenceId={preferenceId}
      />
    </>
  );
}
