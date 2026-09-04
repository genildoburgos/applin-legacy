"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { getWhatsAppUrl } from "@/lib/constants";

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
  showBadge?: boolean;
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
  showBadge = true,
}: HeroSectionProps) {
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
      className={`relative overflow-hidden pb-12 pt-20 md:pb-16 md:pt-28 ${isCentered ? "flex min-h-[580px] items-center md:min-h-[586px]" : ""} ${hasBackgroundImage ? "bg-cover bg-center" : ""}`}
      style={backgroundImage ? { backgroundImage: `url(${backgroundImage})`, backgroundPosition: "center 15%" } : undefined}
    >
      {hasBackgroundImage && <div className="absolute inset-0 bg-black/55" />}
      <div className={`pointer-events-none absolute inset-0 hero-grid ${hasBackgroundImage ? "opacity-[0.08]" : "opacity-[0.04]"}`} />

      <div className="container relative z-10 mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className={isCentered ? "mx-auto max-w-4xl text-center" : "mx-auto max-w-3xl text-center"}
        >
          {showBadge && (
            <div className={`mb-4 text-xs font-medium ${hasBackgroundImage ? "text-white/80" : "text-muted-foreground"}`}>
              {t("hero.badge")}
            </div>
          )}

          <h1 className={`mb-5 break-words text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-[2.5rem] ${hasBackgroundImage ? "text-white" : "text-foreground"}`}>
            {title}
          </h1>

          <p className={`mx-auto mb-8 max-w-2xl text-base leading-relaxed sm:text-lg ${hasBackgroundImage ? "text-white/90" : "text-foreground/70"}`}>
            {subtitle}
          </p>

          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="h-12 min-w-56 bg-[#fbbd08] px-6 text-sm font-bold text-[#071427] transition-all hover:bg-[#f6b600] hover:brightness-100"
            >
              <a href="/servicos" onClick={handlePrimaryCtaClick}>
                {ctaLabel || "Criar meu currículo grátis"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>

            <a href={getWhatsAppUrl("hero", "Ola! Vi o site da Applin e gostaria de entender qual servico e mais indicado para mim.")} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("whatsapp_cta_clicked", { source: "hero" })} className={`inline-flex items-center gap-1 text-base font-normal transition-colors ${hasBackgroundImage ? "text-white/90 hover:text-white" : "text-muted-foreground hover:text-foreground"}`}>
              Conversar pelo WhatsApp
              <ArrowRight className="h-3.5 w-3.5" />
            </a>

            {secondaryLink && (
              <Link
                href={secondaryLink.href}
                onClick={() => {
                  if (secondaryLink.href === "#antes-depois") {
                    trackEvent("landing_cta_clicked", { click_location: "ver_exemplo", landingVersion });
                  }
                }}
                className={`inline-flex items-center gap-1 text-base font-normal transition-colors ${hasBackgroundImage ? "text-white/90 hover:text-white" : "text-muted-foreground hover:text-foreground"}`}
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

        </motion.div>
      </div>
    </section>
  );
}
