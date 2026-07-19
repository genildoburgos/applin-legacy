'use client';

import { Suspense, useEffect, useRef } from 'react';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import dynamic from 'next/dynamic';
import Footer from '@/components/layout/Footer';
import RootHeader from '@/components/layout/RootHeader';
import LpHeroSection from '@/components/landing/LpHeroSection';
import SocialProofBar from '@/components/landing/SocialProofBar';
import DorSection from '@/components/landing/DorSection';
import ComoFuncionaSection from '@/components/landing/ComoFuncionaSection';
import ImprovementsSection from '@/components/landing/ImprovementsSection';
import BeforeAfterComparison from '@/components/landing/BeforeAfterComparison';
import { landingPagesRegistry } from '@/config/landingPages';
import { useUtmParams } from '@/hooks/useUtmParams';
import { trackEvent } from '@/lib/analytics';
import FaqSection from '@/components/landing/FaqSection';
import CaptureSection from '@/components/landing/CaptureSection';
import AudienceSection from '@/components/landing/AudienceSection';
import InterviewConversionSection from '@/components/landing/InterviewConversionSection';
import MessageReinforcementSection from '@/components/landing/MessageReinforcementSection';

const TestimonialsSection = dynamic(() => import('@/components/landing/Testimonials'), {
  ssr: false,
  loading: () => (
    <section className="py-20 md:py-32">
      <div className="mx-auto h-56 max-w-7xl animate-pulse rounded-xl bg-muted/35 px-4 sm:px-6 lg:px-8" />
    </section>
  ),
});

const PricingSection = dynamic(() => import('@/components/landing/PricingSection'), {
  ssr: false,
  loading: () => (
    <section className="py-24 md:py-32">
      <div className="mx-auto h-[400px] max-w-7xl animate-pulse rounded-xl bg-muted/35 px-4 sm:px-6 lg:px-8" />
    </section>
  ),
});

// Removido import duplicado

interface LpPageClientProps {
  variant: string;
}

function LpPageClientInner({ variant }: LpPageClientProps) {
  const { t } = useSafeTranslation();
  const { buildCanvasUrl, utmParams } = useUtmParams();
  const canvasUrl = buildCanvasUrl();
  const hasTrackedRef = useRef(false);
  
  // Resgata o config do registry (com fallback para google)
  const config = landingPagesRegistry[variant] || landingPagesRegistry.google;
  const sections = config.sections;

  useEffect(() => {
    if (hasTrackedRef.current) return;
    trackEvent('visitou_lp_segmentada', {
      variant,
      utm_source: utmParams.utm_source,
      utm_medium: utmParams.utm_medium,
      utm_campaign: utmParams.utm_campaign,
    });
    hasTrackedRef.current = true;
  }, [variant, utmParams]);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">

      
      <RootHeader activeSections={sections} />

      <main>
        <LpHeroSection variant={variant} canvasUrl={canvasUrl} />

        <SocialProofBar />
        {sections.includes('dor') && <DorSection variant={variant} />}
        {sections.includes('comoFunciona') && (
          <ComoFuncionaSection steps={[
            { number: '01', title: t('comoFunciona.step1Title'), description: t('comoFunciona.step1Desc') },
            { number: '02', title: t('comoFunciona.step2Title'), description: t('comoFunciona.step2Desc') },
            { number: '03', title: t('comoFunciona.step3Title'), description: t('comoFunciona.step3Desc') },
            { number: '04', title: t('comoFunciona.step4Title'), description: t('comoFunciona.step4Desc') },
          ]} />
        )}
        {sections.includes('improvements') && <ImprovementsSection />}
        {sections.includes('audience') && <AudienceSection />}
        {sections.includes('beforeAfter') && <BeforeAfterComparison />}
        {sections.includes('metrics') && <InterviewConversionSection />}
        {/* {sections.includes('analysisPreview') && <AnalysisPreviewSection />} */}
        {/* {sections.includes('value') && <MicroSaasValueSection />} */}
        {sections.includes('testimonials') && <TestimonialsSection variant={variant} />}
        {sections.includes('pricing') && <PricingSection />}
        {sections.includes('checklist') && <MessageReinforcementSection />}
        {sections.includes('faq') && <FaqSection variant={variant} />}

        {config.isLeadCapture && <CaptureSection variant={variant} />}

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
                  trackEvent('clicou_cta_lp_segmentada', {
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

      <Footer />
    </div>
  );
}

export default function LpPageClient({ variant }: LpPageClientProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <LpPageClientInner variant={variant} />
    </Suspense>
  );
}
