'use client';

import { Suspense, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import RootHeader from '@/components/layout/RootHeader';
import AnnouncementBanner from '@/components/shared/AnnouncementBanner';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/landing/HeroSection';
import SocialProofBar from '@/components/landing/SocialProofBar';
import DorSection from '@/components/landing/DorSection';
import BeforeAfterComparison from '@/components/landing/BeforeAfterComparison';
import AnalysisPreviewSection from '@/components/landing/AnalysisPreviewSection';
import InterviewConversionSection from '@/components/landing/InterviewConversionSection';
import MicroSaasValueSection from '@/components/landing/MicroSaasValueSection';
import ComoFuncionaSection from '@/components/landing/ComoFuncionaSection';
import AudienceSection from '@/components/landing/AudienceSection';
import MessageReinforcementSection from '@/components/landing/MessageReinforcementSection';
import FaqSection from '@/components/landing/FaqSection';
import CtaFinalSection from '@/components/landing/CtaFinalSection';
import { trackEvent } from '@/lib/analytics';

// Repositioning imports
import { 
  mainLandingHeroConfig, 
  mainLandingComoFuncionaSteps, 
  socialCounterConfig 
} from '@/components/landing/config';
import { MICRO_SAAS_PRICE } from '@/lib/billing';
import SocialCounter from '@/components/landing/SocialCounter';
import AuthorityBlockSection from '@/components/landing/AuthorityBlockSection';
import GuaranteesBlockSection from '@/components/landing/GuaranteesBlockSection';
import DemoPreviewSection from '@/components/landing/DemoPreviewSection';
import InlineCta from '@/components/landing/InlineCta';

const LANDING_VERSION = 'micro_saas_v1';

const TestimonialsSection = dynamic(() => import('@/components/landing/Testimonials'), {
  ssr: false,
  loading: () => (
    <section className="py-20 md:py-32">
      <div className="mx-auto h-56 max-w-7xl animate-pulse rounded-xl bg-muted/35 px-4 sm:px-6 lg:px-8" />
    </section>
  ),
});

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
  title?: string;
  subtitle?: string;
  ctaHelper?: string;
}

function LandingPageInner({ title, subtitle, ctaHelper }: LandingPageClientProps) {
  const hasTrackedVisitRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (!hasTrackedVisitRef.current) {
      trackEvent('visitou_landing', {
        landingVersion: LANDING_VERSION,
      });
      trackEvent('landing_sem_pricing_table', {
        landingVersion: LANDING_VERSION,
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
      
      {/* Banner promocional para o Lead Magnet */}
      <AnnouncementBanner autoDismissSeconds={20} />

      <RootHeader />

      <main>
        {/* 1. Hero — proposta de valor imediata (ATS-pain centralizada) */}
        <HeroSection
          variant="A"
          landingVersion={LANDING_VERSION}
          title={title || mainLandingHeroConfig.title}
          subtitle={subtitle || mainLandingHeroConfig.subtitle}
          ctaLabel={mainLandingHeroConfig.ctaLabel}
          ctaHelper={ctaHelper || mainLandingHeroConfig.ctaHelper}
          subCta={mainLandingHeroConfig.subCta}
          secondaryLink={mainLandingHeroConfig.secondaryLink}
        />

        {/* 2. Contador Social */}
        <SocialCounter
          count={socialCounterConfig.count}
          fallback={socialCounterConfig.fallbackCount}
        />

        {/* 3. Social proof — empresas / credibilidade */}
        <SocialProofBar />

        {/* 4. Dor — problema que o produto resolve */}
        <DorSection />

        {/* 5. Como funciona — passo a passo simples */}
        <ComoFuncionaSection steps={mainLandingComoFuncionaSteps} />

        {/* 6. Autoridade (Badges ATS) */}
        <AuthorityBlockSection />

        {/* 7. Garantias */}
        <GuaranteesBlockSection />

        {/* 8. Antes/Depois — prova visual do resultado */}
        <BeforeAfterComparison />

        {/* 9. Preview da análise ATS — demonstração do produto */}
        <AnalysisPreviewSection />

        {/* 10. Inline CTA */}
        <InlineCta />

        {/* 11. Modelo de negócio — "pague só se gostar" */}
        <MicroSaasValueSection />

        {/* 12. Prova social — depoimentos de usuários */}
        <TestimonialsSection />

        {/* 13. Público-alvo — quem pode usar */}
        <AudienceSection />

        {/* 14. Conversão entrevista — benefício final */}
        <InterviewConversionSection />

        {/* 15. Checklist + reforço de mensagem */}
        <MessageReinforcementSection />

        {/* 16. FAQ */}
        <FaqSection />

        {/* 17. CTA Final */}
        <CtaFinalSection />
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
