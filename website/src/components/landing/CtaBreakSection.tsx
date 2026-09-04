"use client";

import { ArrowRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

interface CtaBreakSectionProps {
  landingVersion?: string;
  headline?: string;
  subline?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export default function CtaBreakSection({
  landingVersion = "default",
  headline = "Seu próximo currículo está a um clique.",
  subline = "Sem conta, sem assinatura. Você paga uma vez e recebe tudo pronto.",
  ctaLabel = "Criar meu currículo agora",
  ctaHref = "/servicos",
}: CtaBreakSectionProps) {
  return (
    <section className="bg-[#fbbd08] py-16 md:py-20">
      <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mb-4 text-3xl font-extrabold tracking-tight text-[#071427] md:text-4xl lg:text-5xl">
            {headline}
          </h2>
          <p className="mb-8 text-base leading-relaxed text-[#071427]/75 md:text-lg">
            {subline}
          </p>
          <a
            href={ctaHref}
            target={ctaHref.startsWith("https://") ? "_blank" : undefined}
            rel={ctaHref.startsWith("https://") ? "noopener noreferrer" : undefined}
            onClick={() =>
              trackEvent("landing_cta_clicked", {
                click_location: "cta_break",
                landingVersion,
              })
            }
            className="inline-flex items-center gap-2 rounded-lg bg-[#071427] px-8 py-4 text-sm font-bold text-[#fbbd08] transition-all hover:bg-[#0f2040] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#071427] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fbbd08]"
          >
            {ctaLabel}
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
