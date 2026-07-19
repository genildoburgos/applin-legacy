"use client";

import { useMounted } from '@/hooks/useMounted';
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useUtmParams } from "@/hooks/useUtmParams";
import { trackEvent } from "@/lib/analytics";
import { useTranslation } from "react-i18next";
import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";

export default function CtaFinalSection() {
  const { buildCanvasUrl } = useUtmParams();
  const { t } = useTranslation();
  const mounted = useMounted();

  if (!mounted) return null;

  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
          {t('ctaFinal.headline')}{' '}
          <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">{t('ctaFinal.headlineHighlight')}</span>
        </h2>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
          {t('ctaFinal.description')}
        </p>

        <div className="mt-10 flex justify-center">
          <Button
            asChild
            variant="brand"
            size="lg"
            className="h-12 px-8 font-semibold"
          >
            <Link 
              href={buildCanvasUrl()}
              onClick={() => trackEvent("clicou_cta_gratis", { click_location: "landing_cta_final" })}
            >
              {t('ctaFinal.cta')}
            </Link>
          </Button>
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          {t('ctaFinal.supportingText', { price: MICRO_SAAS_PRICE_LABEL })}
        </p>
      </div>
    </section>
  );
}
