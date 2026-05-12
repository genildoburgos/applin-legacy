"use client";

import Link from "next/link";
import { CheckCircle, Loader2 } from "lucide-react";
import { motion, Variants } from "framer-motion";
import { useEffect } from "react";
import { useBillingCatalog } from "@/hooks/useBillingCatalog";
import { formatCurrency } from "@/lib/billing";
import { trackEvent } from "@/lib/analytics";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

function getPlanCta(credits: number): string {
  if (credits === 1) return "Gerar 1 currículo";
  if (credits === 3) return "Comprar 3 currículos";
  if (credits === 5) return "Comprar 5 currículos";
  return `Comprar ${credits} currículos`;
}

function getPlanDescription(credits: number): string {
  if (credits === 1) return "Para quem quer adaptar o currículo para uma vaga específica.";
  if (credits === 3) return "Para quem vai se candidatar para mais de uma vaga.";
  if (credits === 5) return "Para quem está se candidatando para várias vagas na semana.";
  return "Pacote para candidaturas direcionadas.";
}

function formatPriceDisplay(value: number): string {
  return formatCurrency(value).replace(",00", "");
}

export default function PrecosSection() {
  const { offers, isLoading, error } = useBillingCatalog();
  const sortedOffers = [...offers].sort((a, b) => a.credits - b.credits);

  useEffect(() => {
    trackEvent("visualizou_planos", { source: "landing" });
  }, []);

  return (
    <section id="precos" className="py-16 text-foreground md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.05em] text-text-secondary">
            PLANOS E PREÇOS
          </p>
          <h2 className="mb-5 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Escolha quantos currículos quer adaptar
          </h2>
          {/* <p className="text-lg text-muted-foreground">
            Pare de enviar o mesmo currículo para vagas diferentes. Cada crédito transforma seu currículo em uma versão
            mais alinhada com a oportunidade, pronta para revisar, editar e baixar em PDF.
          </p> */}
          <p className="mt-3 text-sm text-muted-foreground">
           Pare de enviar o mesmo currículo para vagas diferentes. Cada crédito transforma seu currículo em uma versão
            mais alinhada com a oportunidade, pronta para revisar, editar e baixar em PDF.
          </p>
        </div>

        {isLoading ? (
          <div className="flex h-48 items-center justify-center rounded-2xl border border-border/70 bg-card/50">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary" />
            <span className="text-sm text-muted-foreground">Carregando planos...</span>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-5 text-sm text-destructive">
            {error}
          </div>
        ) : (
          <motion.div
            className="grid gap-5 md:grid-cols-3"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
          >
            {sortedOffers.map((offer) => {
              const isPopular = offer.id === "pack_popular";
              const regularPrice = isPopular ? formatCurrency(39.9) : null;

              return (
                <motion.article
                  key={offer.id}
                  variants={itemVariants}
                  className={`relative flex min-h-[560px] flex-col rounded-2xl border p-9 md:min-h-[590px] md:p-10 ${isPopular ? "border-primary/35 bg-card ring-1 ring-primary/30" : "border-border/70 bg-card/80"}`}
                >
                  {isPopular ? (
                    <div className="absolute left-0 right-0 top-0 flex -translate-y-1/2 justify-center">
                      <span className="rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-[0.05em] text-primary-foreground">
                        Mais escolhido
                      </span>
                    </div>
                  ) : null}

                  <div className="mb-10">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                      {offer.title}
                    </p>
                    <h3 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
                      {offer.credits} {offer.credits === 1 ? "currículo adaptado" : "currículos adaptados"}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{getPlanDescription(offer.credits)}</p>
                    <p className="mt-5 text-xs font-semibold uppercase tracking-[0.05em] text-primary">
                      Preço beta
                    </p>
                    <p className="mt-2 text-4xl font-black tracking-tight text-foreground">
                      {formatPriceDisplay(offer.price)}
                    </p>
                    {regularPrice ? (
                      <p className="mt-2 text-xs text-muted-foreground">
                        Preço regular previsto: {regularPrice}
                      </p>
                    ) : null}
                  </div>

                  <ul className="mb-12 flex-1 space-y-5">
                    <li className="flex items-start gap-3">
                      <CheckCircle className="mt-[1px] h-[18px] w-[18px] shrink-0 text-primary" />
                      <span className="text-sm text-muted-foreground">
                        {offer.credits} {offer.credits === 1 ? "currículo focado na vaga certa" : "currículos focados em vagas certas"}
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="mt-[1px] h-[18px] w-[18px] shrink-0 text-primary" />
                      <span className="text-sm text-muted-foreground">Controle total antes de enviar</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="mt-[1px] h-[18px] w-[18px] shrink-0 text-primary" />
                      <span className="text-sm text-muted-foreground">PDF pronto para candidatura</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="mt-[1px] h-[18px] w-[18px] shrink-0 text-primary" />
                      <span className="text-sm text-muted-foreground">30 dias para usar sem pressa</span>
                    </li>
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
                    className={`mt-auto inline-flex h-11 w-full items-center justify-center rounded-xl px-4 text-center text-xs font-bold uppercase tracking-[0.05em] transition-colors ${isPopular ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border border-border bg-background text-foreground hover:bg-muted/40"}`}
                  >
                    {getPlanCta(offer.credits)}
                  </Link>
                </motion.article>
              );
            })}
          </motion.div>
        )}
      </div>
    </section>
  );
}
