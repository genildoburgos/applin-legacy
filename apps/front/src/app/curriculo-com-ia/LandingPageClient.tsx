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

const LANDING_VERSION = 'micro_saas_v1';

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
    "price": "9.90",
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
        {/* 1. Hero — proposta de valor imediata */}
        <HeroSection
          variant="A"
          landingVersion={LANDING_VERSION}
          title={title}
          subtitle={subtitle}
          ctaHelper={ctaHelper}
        />

        {/* 2. Social proof — empresas / credibilidade */}
        <SocialProofBar />

        {/* 3. Dor — problema que o produto resolve */}
        <DorSection />

        {/* 4. Como funciona — passo a passo simples */}
        <ComoFuncionaSection />

        {/* 5. Antes/Depois — prova visual do resultado */}
        <BeforeAfterComparison />

        {/* 6. Preview da análise ATS — demonstração do produto */}
        <AnalysisPreviewSection />

        {/* 7. Modelo de negócio — "pague só se gostar" */}
        <MicroSaasValueSection />

        {/* 8. Prova social — depoimentos de usuários */}
        <TestimonialsSection />

        {/* 9. Público-alvo — quem pode usar */}
        <AudienceSection />

        {/* 10. Conversão entrevista — benefício final */}
        <InterviewConversionSection />

        {/* 11. Preços — reforço do modelo transacional */}
        <PricingSection />

        {/* 12. Checklist + reforço de mensagem */}
        <MessageReinforcementSection />

        {/* 13. FAQ */}
        <FaqSection />

        {/* 14. CTA Final */}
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
