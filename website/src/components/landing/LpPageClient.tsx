'use client';

import { useEffect, useRef } from 'react';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import Footer from '@/components/layout/Footer';
import RootHeader from '@/components/layout/RootHeader';
import LpHeroSection from '@/components/landing/LpHeroSection';
import LpSectionsRenderer from '@/components/landing/LpSectionsRenderer';
import { getLandingPageConfig } from '@/config/landingPages';
import { useUtmParams } from '@/hooks/useUtmParams';
import { trackEvent } from '@/lib/analytics';

interface LpPageClientProps {
  variant: string;
  children?: React.ReactNode;
}

function LpPageClientInner({ variant, children }: LpPageClientProps) {
  const { t } = useSafeTranslation();
  const { buildCanvasUrl, isReady, utmParams } = useUtmParams();
  
  // Resgata a configuração do registry com validação explícita (sem fallback silencioso)
  const config = getLandingPageConfig(variant);
  const canvasUrl = buildCanvasUrl({ para: config.persona });
  const hasTrackedRef = useRef(false);
  const sections = config.sections;

  useEffect(() => {
    if (!isReady || hasTrackedRef.current) return;
    trackEvent('landing_viewed', {
      variant,
      ...(utmParams.utm_source ? { utm_source: utmParams.utm_source } : {}),
      ...(utmParams.utm_medium ? { utm_medium: utmParams.utm_medium } : {}),
      ...(utmParams.utm_campaign ? { utm_campaign: utmParams.utm_campaign } : {}),
      ...(utmParams.utm_content ? { utm_content: utmParams.utm_content } : {}),
      ...(utmParams.utm_term ? { utm_term: utmParams.utm_term } : {}),
    });
    hasTrackedRef.current = true;
  }, [isReady, variant, utmParams]);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <RootHeader activeSections={sections} />

      <main>
        <LpHeroSection variant={variant} canvasUrl={canvasUrl} />

        <LpSectionsRenderer
          sections={sections}
          variant={variant}
          isLeadCapture={config.isLeadCapture}
        >
          {children}
        </LpSectionsRenderer>

        {/* Final CTA — inline, consistent across all variants */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              {t('ctaFinal.headline')} {t('ctaFinal.headlineHighlight')}
            </h2>
            <p className="mt-4 text-base text-muted-foreground md:text-lg">
              {t('ctaFinal.description')}
            </p>
            <div className="mt-8 flex justify-center">
              <a
                href={canvasUrl}
                onClick={() =>
                  trackEvent('landing_cta_clicked', {
                    click_location: `lp_${variant}_final`,
                    position: 'final',
                  })
                }
                className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-primary px-8 text-sm font-bold text-primary-foreground shadow-md shadow-primary/20 transition-all hover:brightness-95 sm:w-auto sm:text-base"
              >
                {t('ctaFinal.cta')}
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer hideEditorialLinks />
    </div>
  );
}

export default function LpPageClient({ variant, children }: LpPageClientProps) {
  return <LpPageClientInner variant={variant}>{children}</LpPageClientInner>;
}
