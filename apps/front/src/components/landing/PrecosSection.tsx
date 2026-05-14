"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CheckCircle, Loader2 } from "lucide-react";
import { motion, Variants } from "framer-motion";
import { useBillingCatalog } from "@/hooks/useBillingCatalog";
import { formatCurrency } from "@/lib/billing";
import { BillingOffer } from "@/lib/billing";
import { trackEvent } from "@/lib/analytics";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

function formatPriceDisplay(value: number): string {
  return formatCurrency(value).replace(",00", "");
}

function getPlanHighlights(credits: number): string[] {
  return [
    `${credits} curriculos adaptados`,
    "Revisao e edicao antes do PDF",
    credits >= 10 ? "Melhor custo por candidatura" : "Valido por 30 dias",
  ];
}

function selectPaidOffers(offers: BillingOffer[]): BillingOffer[] {
  const paidOffers = offers
    .filter((offer) => offer.credits > 1)
    .sort((a, b) => a.credits - b.credits);

  const threeCreditOffer = paidOffers.find((offer) => offer.credits === 3);
  const highValueOffer =
    paidOffers.find((offer) => offer.credits === 10) ??
    [...paidOffers].reverse().find((offer) => offer.credits !== 3);

  return [highValueOffer, threeCreditOffer].filter(
    (offer): offer is BillingOffer => Boolean(offer),
  );
}

export default function PrecosSection() {
  const { offers, isLoading, error } = useBillingCatalog();
  const paidOffers = selectPaidOffers(offers);
  const highlightedCredits = Math.max(...paidOffers.map((offer) => offer.credits), 0);

  useEffect(() => {
    trackEvent("visualizou_planos", { source: "landing" });
  }, []);

  return (
    <section id="precos" className="py-16 text-foreground md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Preços
          </h2>
        </div>

        {isLoading ? (
          <div className="mx-auto flex h-48 max-w-5xl items-center justify-center rounded-lg border border-border/70 bg-card/50">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary" />
            <span className="text-sm text-muted-foreground">Carregando planos...</span>
          </div>
        ) : error ? (
          <div className="mx-auto max-w-5xl rounded-lg border border-destructive/20 bg-destructive/5 p-5 text-sm text-destructive">
            {error}
          </div>
        ) : (
          <motion.div
            className="mx-auto grid max-w-5xl gap-5 md:grid-cols-2"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
          >
            {paidOffers.map((offer) => {
              const isHighlighted = offer.credits === highlightedCredits;

              return (
                <motion.article
                  key={offer.id}
                  variants={itemVariants}
                  className={`relative flex min-h-[430px] flex-col rounded-lg border p-8 md:p-9 ${
                    isHighlighted
                      ? "border-primary/50 bg-card shadow-sm ring-1 ring-primary/35"
                      : "border-border/70 bg-card/80"
                  }`}
                >
                  {isHighlighted ? (
                    <div className="absolute left-0 right-0 top-0 flex -translate-y-1/2 justify-center">
                      <span className="rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-[0.05em] text-primary-foreground">
                        Comece aqui
                      </span>
                    </div>
                  ) : null}

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                      {offer.credits} curriculos adaptados
                    </p>
                    <h3 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                      {offer.credits === highlightedCredits ? "Busca ativa" : "Essencial"}
                    </h3>
                    <p className="mt-4 text-4xl font-black tracking-tight text-foreground">
                      {formatPriceDisplay(offer.price)}
                    </p>
                  </div>

                  <div className="my-6 h-px w-full bg-border" />

                  <ul className="mb-8 flex-1 space-y-4">
                    {getPlanHighlights(offer.credits).map((highlight) => (
                      <li key={highlight} className="flex items-start gap-3">
                        <CheckCircle className="mt-[1px] h-[18px] w-[18px] shrink-0 text-primary" />
                        <span className="text-sm text-muted-foreground">
                          {highlight}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/cadastro"
                    onClick={() =>
                      trackEvent("clicou_comprar", {
                        source: "landing",
                        packageId: offer.id,
                        credits: offer.credits,
                        price: offer.price,
                      })
                    }
                    className={`mt-auto inline-flex h-11 w-full items-center justify-center rounded-md px-4 text-center text-xs font-bold uppercase tracking-[0.05em] transition-colors ${
                      isHighlighted
                        ? "bg-primary text-primary-foreground hover:bg-primary/90"
                        : "border border-border bg-background text-foreground hover:bg-muted/40"
                    }`}
                  >
                    Comprar {offer.credits} curriculos
                  </Link>
                </motion.article>
              );
            })}
          </motion.div>
        )}
        <div className="mx-auto mt-10 flex max-w-3xl flex-col items-center justify-between gap-4 rounded-lg border border-border bg-card px-5 py-4 text-center shadow-sm sm:flex-row sm:text-left">
          <div>
            <p className="text-sm font-semibold text-foreground">
              Quer testar antes?
            </p>
            <p className="text-sm text-muted-foreground">
              Gere 1 curriculo adaptado gratis e veja o resultado.
            </p>
          </div>
          <Link
            href="/cadastro"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-md border border-border bg-background px-4 text-xs font-bold uppercase tracking-[0.05em] text-foreground transition-colors hover:bg-muted/50"
          >
            Testar gratis
          </Link>
        </div>
      </div>
    </section>
  );
}
