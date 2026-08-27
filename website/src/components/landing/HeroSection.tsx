"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { useUtmParams } from "@/hooks/useUtmParams";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";

interface HeroSectionProps {
  variant: "A" | "B";
  landingVersion: string;
  title?: React.ReactNode | string;
  subtitle?: React.ReactNode;
  ctaHelper?: string;
  ctaLabel?: string;
  subCta?: string;
  secondaryLink?: { label: string; href: string };
  backgroundImage?: string;
  centered?: boolean;
}

export default function HeroSection({
  variant,
  landingVersion,
  title = "Adapte seu currículo para cada vaga.",
  subtitle = "Cole a vaga, envie seu currículo e receba uma versão com as experiências mais relevantes priorizadas.",
  ctaLabel,
  subCta,
  secondaryLink,
  backgroundImage,
  centered = false,
}: HeroSectionProps) {
  const { buildCanvasUrl } = useUtmParams();
  const { t } = useSafeTranslation();
  const hasBackgroundImage = Boolean(backgroundImage);
  const isCentered = centered || hasBackgroundImage;

  const handlePrimaryCtaClick = () => {
    trackEvent("landing_cta_clicked", {
      click_location: "hero",
      heroVariant: variant,
      landingVersion,
    });
  };

  return (
    <section
      className={`relative overflow-hidden pb-12 pt-20 md:pb-16 md:pt-28 ${isCentered ? "flex min-h-[620px] items-center md:min-h-[700px]" : ""} ${hasBackgroundImage ? "bg-cover bg-center" : ""}`}
      style={backgroundImage ? { backgroundImage: `url(${backgroundImage})` } : undefined}
    >
      {hasBackgroundImage && <div className="absolute inset-0 bg-[#071427]/72" />}
      <div className={`pointer-events-none absolute inset-0 hero-grid ${hasBackgroundImage ? "opacity-[0.08]" : "opacity-[0.04]"}`} />

      <div className="container relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className={isCentered ? "mx-auto max-w-4xl text-center" : "mx-auto max-w-3xl text-center"}
        >
          <div className={`mb-4 text-xs font-medium ${hasBackgroundImage ? "text-white/80" : "text-muted-foreground"}`}>
            {t("hero.badge")}
          </div>

          <h1 className={`mb-5 break-words text-4xl font-extrabold tracking-tighter sm:text-5xl lg:text-[4.5rem] lg:leading-[1.05] ${hasBackgroundImage ? "text-white" : "text-foreground"}`}>
            {title}
          </h1>

          <p className={`mx-auto mb-8 max-w-2xl text-base leading-relaxed sm:text-lg ${hasBackgroundImage ? "text-white/85" : "text-foreground/70"}`}>
            {subtitle}
          </p>

          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="h-10 px-4 text-xs font-semibold transition-all hover:brightness-90 sm:h-12 sm:px-6 sm:text-sm"
            >
              <Link href={buildCanvasUrl()} onClick={handlePrimaryCtaClick}>
                {ctaLabel || "Testar grátis agora"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>

            {secondaryLink && (
              <Link
                href={secondaryLink.href}
                onClick={() => {
                  if (secondaryLink.href === "#antes-depois") {
                    trackEvent("landing_cta_clicked", { click_location: "ver_exemplo", landingVersion });
                  }
                }}
                className={`inline-flex items-center gap-1 text-sm font-medium underline-offset-4 transition-colors hover:underline ${hasBackgroundImage ? "text-white/85 hover:text-white" : "text-muted-foreground hover:text-foreground"}`}
              >
                {secondaryLink.label}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          {subCta && (
            <p className={`mt-3 text-xs ${hasBackgroundImage ? "text-white/70" : "text-muted-foreground/80"}`}>
              {subCta}
            </p>
          )}

          <p className={`mt-2 text-[11px] ${hasBackgroundImage ? "text-white/60" : "text-muted-foreground/55"}`}>
            {t("hero.priceMicrocopy", { price: MICRO_SAAS_PRICE_LABEL })}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
