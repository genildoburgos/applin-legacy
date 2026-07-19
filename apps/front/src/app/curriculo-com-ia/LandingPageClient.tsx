'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import { SafeTrans } from '@/components/common/SafeTrans';
import TestimonialsSection from '@/components/landing/Testimonials';
import RootHeader from '@/components/layout/RootHeader';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/landing/HeroSection';
import SocialProofBar from '@/components/landing/SocialProofBar';
import DorSection from '@/components/landing/DorSection';
import BeforeAfterComparison from '@/components/landing/BeforeAfterComparison';
import ComoFuncionaSection from '@/components/landing/ComoFuncionaSection';
import FaqSection from '@/components/landing/FaqSection';
import { trackEvent } from '@/lib/analytics';
import { MICRO_SAAS_PRICE } from '@/lib/billing';
import PricingSection from '@/components/landing/PricingSection';
import ImprovementsSection from '@/components/landing/ImprovementsSection';
import AudienceSection from '@/components/landing/AudienceSection';
import InterviewConversionSection from '@/components/landing/InterviewConversionSection';
import MessageReinforcementSection from '@/components/landing/MessageReinforcementSection';

const LANDING_VERSION = 'micro_saas_v1';

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "Applin — Currículos com IA",
  "applicationCategory": "BusinessApplication",
  "operatingSystem": "Web",
  "url": "https://app.applin.com.br/curriculo-com-ia",
  "description": "Adapte seu currículo para cada vaga com IA. Score ATS gratuito, reescrita inteligente e download em PDF + DOCX.",
  "offers": {
    "@type": "Offer",
    "price": MICRO_SAAS_PRICE.toFixed(2),
    "priceCurrency": "BRL",
    "description": "Pagamento único por currículo. Preview e análise gratuitos."
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "reviewCount": "127"
  }
};

interface LandingPageClientProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  ctaHelper?: string;
}

function LandingPageInner({ title, subtitle, ctaHelper }: LandingPageClientProps) {
  const hasTrackedVisitRef = useRef(false);
  const [layoutVariant, setLayoutVariant] = useState<'A' | 'B'>('A');
  const { t } = useSafeTranslation();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let activeVariant = localStorage.getItem('landing_layout_variant') as 'A' | 'B';
    if (!activeVariant || (activeVariant !== 'A' && activeVariant !== 'B')) {
      activeVariant = Math.random() < 0.5 ? 'A' : 'B';
      localStorage.setItem('landing_layout_variant', activeVariant);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLayoutVariant(activeVariant);

    if (!hasTrackedVisitRef.current) {
      trackEvent('visitou_landing', {
        landingVersion: LANDING_VERSION,
        layoutVariant: activeVariant,
      });
      trackEvent('landing_sem_pricing_table', {
        landingVersion: LANDING_VERSION,
        layoutVariant: activeVariant,
      });
      hasTrackedVisitRef.current = true;
    }
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      {/* Banner promocional removido para simplificar o header */}

      <RootHeader />

      <main>
        {/* 1. Hero — proposta de valor imediata (ATS-pain centralizada) */}
        <HeroSection
          variant="A"
          landingVersion={LANDING_VERSION}
          title={
            title || (
              <>
                {t('hero.title').split('<br/>')[0]} <br className="hidden lg:block" />
                <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent drop-shadow-sm">{t('hero.titleHighlight')}</span>
              </>
            )
          }
          subtitle={
            subtitle || (
              <SafeTrans
                i18nKey="hero.subtitle"
                components={[
                  <span key="0" className="text-primary font-semibold" />
                ]}
              />
            )
          }
          ctaLabel={t('hero.cta')}
          ctaHelper={ctaHelper}
          subCta={t('hero.subCta')}
          secondaryLink={{ label: t('hero.seeExample'), href: '#antes-depois' }}
        />

        {/* 3. Social proof — empresas / credibilidade */}
        <SocialProofBar />

        {/* Container Flex-Col para reordenar via CSS order sem causar Hydration Mismatch */}
        <div className="flex flex-col">
          <div className={layoutVariant === 'B' ? 'order-2' : 'order-1'}>
            {/* 5. Como funciona — passo a passo simples */}
            <ComoFuncionaSection steps={[
              { number: '01', title: t('comoFunciona.step1Title'), description: t('comoFunciona.step1Desc') },
              { number: '02', title: t('comoFunciona.step2Title'), description: t('comoFunciona.step2Desc') },
              { number: '03', title: t('comoFunciona.step3Title'), description: t('comoFunciona.step3Desc') },
              { number: '04', title: t('comoFunciona.step4Title'), description: t('comoFunciona.step4Desc') },
            ]} />
          </div>
          <div className={layoutVariant === 'B' ? 'order-1' : 'order-2'}>
            {/* 4. Dor — problema que o produto resolve */}
            <DorSection />
          </div>
        </div>

        < ImprovementsSection/>

        {/* Audience — para quem é */}
        <AudienceSection />

        {/* {<AnalysisPreviewSection />}      */}

        {/* 8. Antes/Depois — prova visual do resultado */}
        <BeforeAfterComparison />

        {/* Metrics — prova de resultados */}
        <InterviewConversionSection />

        {/* 12. Prova social — depoimentos de usuários */}
        <TestimonialsSection />

        {/* <PricingSection /> */}
        <PricingSection />

        {/* Checklist de autodiagnóstico — após pricing, antes do FAQ */}
        <MessageReinforcementSection />

        {/* 16. FAQ */}
        <FaqSection />
      </main>

      <Footer />
    </div>
  );
}

export default function LandingPage({ title, subtitle, ctaHelper }: LandingPageClientProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <LandingPageInner title={title} subtitle={subtitle} ctaHelper={ctaHelper} />
    </Suspense>
  );
}
