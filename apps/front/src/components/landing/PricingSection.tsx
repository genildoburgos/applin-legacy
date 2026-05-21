"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { CheckCircle, Loader2, Lock, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { SUPPORT_WHATSAPP_URL } from "@/lib/constants";
import { useBillingCatalog } from "@/hooks/useBillingCatalog";
import { useIntegratedCheckout } from "@/hooks/useIntegratedCheckout";
import { IntegratedCheckoutSheet } from "@/components/billing/IntegratedCheckoutSheet";
import { BillingOffer, formatCurrency } from "@/lib/billing";
import { trackEvent } from "@/lib/analytics";

function selectLandingOffers(offers: BillingOffer[]): BillingOffer[] {
  const paidOffers = offers
    .filter((offer) => offer.credits >= 1)
    .sort((a, b) => a.credits - b.credits);

  // Selecionar 1, 3 e 10. Se não existirem, pegar os 3 primeiros.
  const preferredCredits = [1, 3, 10];
  const preferredOffers = preferredCredits
    .map((credits) => paidOffers.find((offer) => offer.credits === credits))
    .filter((offer): offer is BillingOffer => Boolean(offer));

  if (preferredOffers.length >= 3) {
    return preferredOffers.slice(0, 3);
  }

  const remainingOffers = paidOffers.filter(
    (offer) => !preferredCredits.includes(offer.credits)
  );

  return [...preferredOffers, ...remainingOffers].slice(0, 3);
}

function getPlanHighlights(credits: number): string[] {
  const firstLine =
    credits === 1
      ? "1 currículo adaptado para vaga"
      : `${credits} currículos adaptados para vagas`;

  return [
    firstLine,
    "Revisão e edição antes de exportar o PDF",
    "Análise de compatibilidade com ATS Score",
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
      className={`relative flex flex-col rounded-2xl border p-6 md:p-8 transition-transform hover:-translate-y-1 ${
        isPrimary
          ? "border-amber-400 bg-card shadow-lg ring-2 ring-amber-300/60 z-10 md:scale-105"
          : isSecondary
            ? "border-primary/45 bg-card shadow-md ring-1 ring-primary/25"
            : "border-border/70 bg-card/80"
      }`}
    >
      {badge && (
        <span
          className={`absolute -top-3.5 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap rounded-full px-4 py-1 text-[11px] font-extrabold uppercase tracking-widest shadow-sm ${
            isPrimary
              ? "bg-amber-400 text-amber-950"
              : isSecondary
                ? "border-2 border-primary/40 bg-background text-foreground"
                : "border border-border bg-background text-foreground"
          }`}
        >
          {badge}
        </span>
      )}

      {offer.discountPercent > 0 && (
        <span className="absolute top-4 right-4 z-10 rounded-full bg-green-600 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
          -{offer.discountPercent}%
        </span>
      )}

      <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground text-center mt-2">
        {offer.title}
      </p>

      <div className="mt-4 text-center">
        <p className="text-4xl md:text-5xl font-black tracking-tight text-foreground">
          {formatCurrency(offer.price)}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {formatCurrency(offer.unitPrice)} por currículo
        </p>
      </div>

      <div className="my-6 h-px w-full bg-border" />

      <ul className="mb-8 flex-1 space-y-4">
        {getPlanHighlights(offer.credits).map((h) => (
          <li key={h} className="flex items-start gap-3">
            <CheckCircle className={`mt-0.5 h-5 w-5 shrink-0 ${isPrimary ? "text-amber-500" : "text-primary"}`} />
            <span className="text-sm text-foreground/80">{h}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => onBuy(offer.id)}
        disabled={isProcessing}
        className={`mt-auto inline-flex h-12 w-full items-center justify-center rounded-xl px-4 text-sm font-bold uppercase tracking-wide transition-all disabled:opacity-60 ${
          isPrimary
            ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-md hover:shadow-lg"
            : isSecondary
              ? "border-2 border-primary/40 bg-primary/5 text-primary hover:bg-primary/10"
              : "border border-border bg-background text-foreground hover:bg-muted"
        }`}
      >
        {isProcessing ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          `Comprar ${offer.credits} ${offer.credits === 1 ? "crédito" : "créditos"}`
        )}
      </button>
    </article>
  );
}

export default function PricingSection() {
  const { offers, isLoading, error } = useBillingCatalog();
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    checkoutUrl,
    preferenceId,
    isProcessingPackage,
    startCheckout,
  } = useIntegratedCheckout();
  
  const hasTrackedRef = useRef(false);

  const landingOffers = selectLandingOffers(offers);

  const handleBuyClick = (packageId: string) => {
    trackEvent("clicou_comprar", { source: "landing-page", packageId });
    void startCheckout(packageId, { source: "landing-page", returnUrl: "/" });
  };

  useEffect(() => {
    if (!hasTrackedRef.current) {
      trackEvent("visualizou_precos_landing", { source: "landing-page" });
      hasTrackedRef.current = true;
    }
  }, []);

  return (
    <section className="relative overflow-hidden py-24 md:py-32 bg-slate-50/50 dark:bg-slate-950/50">
      <div className="absolute inset-0 bg-grid-slate-200/50 dark:bg-grid-slate-800/25 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:[mask-image:linear-gradient(0deg,rgba(0,0,0,1),rgba(0,0,0,0.4))]" />
      
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            Planos simples e transparentes
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Acelere sua recolocação com currículos perfeitamente adaptados para as vagas que você deseja.
          </p>
        </div>

        {/* Free Tier Callout */}
        <div className="mx-auto mb-16 max-w-3xl">
          <div className="relative overflow-hidden rounded-2xl border border-primary/30 bg-primary/5 p-6 md:p-8">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
            <div className="relative flex flex-col items-center justify-between gap-6 md:flex-row">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/20">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">
                    Primeiro currículo grátis
                  </h3>
                  <p className="mt-1 text-muted-foreground">
                    Crie sua conta agora e gere 1 currículo com análise completa sem pagar nada.
                  </p>
                </div>
              </div>
              <Link
                href="/cadastro"
                className="shrink-0 rounded-xl bg-primary px-8 py-3.5 text-sm font-bold uppercase tracking-wide text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              >
                Começar grátis
              </Link>
            </div>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="mx-auto max-w-5xl">
          {isLoading ? (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-border/70 bg-card/50">
              <Loader2 className="mr-3 h-8 w-8 animate-spin text-primary" />
              <span className="text-lg text-muted-foreground">Carregando planos...</span>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-8 text-center text-destructive">
              <p className="font-medium">{error}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-4 lg:gap-8 items-center pt-4">
              {landingOffers.map((offer) => (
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

        {/* Checkout Sheet */}
        <IntegratedCheckoutSheet
          open={isCheckoutOpen}
          onOpenChange={setIsCheckoutOpen}
          checkoutUrl={checkoutUrl}
          preferenceId={preferenceId}
        />
      </div>
    </section>
  );
}
