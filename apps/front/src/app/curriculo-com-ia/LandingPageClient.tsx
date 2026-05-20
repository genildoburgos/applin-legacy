'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import RootHeader from '@/components/layout/RootHeader';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/landing/HeroSection';
import SocialProofBar from '@/components/landing/SocialProofBar';
import DorSection from '@/components/landing/DorSection';
import BeforeAfterComparison from '@/components/landing/BeforeAfterComparison';
import AnalysisPreviewSection from '@/components/landing/AnalysisPreviewSection';
import InterviewConversionSection from '@/components/landing/InterviewConversionSection';
import ThreeOptionsSection from '@/components/landing/ThreeOptionsSection';
import CtaBannerSection from '@/components/landing/CtaBannerSection';
import ComoFuncionaSection from '@/components/landing/ComoFuncionaSection';
import AudienceSection from '@/components/landing/AudienceSection';
import MessageReinforcementSection from '@/components/landing/MessageReinforcementSection';
import FaqSection from '@/components/landing/FaqSection';
import CtaFinalSection from '@/components/landing/CtaFinalSection';
import { trackEvent } from '@/lib/analytics';

const HERO_VARIANT_KEY = 'lp_hero_copy_v1';
const LANDING_VERSION = 'B_official';

const ModelosSection = dynamic(() => import('@/components/landing/ModelosSection'), {
  ssr: false,
  loading: () => (
    <section className="py-16 md:py-24">
      <div className="mx-auto h-64 max-w-7xl animate-pulse rounded-xl bg-muted/35 px-4 sm:px-6 lg:px-8" />
    </section>
  ),
});

const TestimonialsSection = dynamic(() => import('@/components/landing/Testimonials'), {
  ssr: false,
  loading: () => (
    <section className="py-20 md:py-32">
      <div className="mx-auto h-56 max-w-7xl animate-pulse rounded-xl bg-muted/35 px-4 sm:px-6 lg:px-8" />
    </section>
  ),
});

type HeroVariant = 'A' | 'B';

export default function LandingPage() {
  const [heroVariant, setHeroVariant] = useState<HeroVariant>('A');
  const hasTrackedVisitRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const readOrCreateVariant = (key: string): 'A' | 'B' => {
      const stored = window.localStorage.getItem(key);
      if (stored === 'A' || stored === 'B') return stored;
      const assigned = Math.random() < 0.5 ? 'A' : 'B';
      window.localStorage.setItem(key, assigned);
      return assigned;
    };

    const assignedVariant = readOrCreateVariant(HERO_VARIANT_KEY);
    setHeroVariant((current) =>
      current === assignedVariant ? current : assignedVariant,
    );

    if (!hasTrackedVisitRef.current) {
      trackEvent('visitou_landing', {
        heroVariant: assignedVariant,
        landingVersion: LANDING_VERSION,
      });
      hasTrackedVisitRef.current = true;
    }
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <RootHeader />

      <main>
        <HeroSection variant={heroVariant} landingVersion={LANDING_VERSION} />
        <SocialProofBar />
        <DorSection />
        <BeforeAfterComparison />
        <ComoFuncionaSection />
        <AnalysisPreviewSection />
        <ThreeOptionsSection />
        <InterviewConversionSection />
        <TestimonialsSection />
        <ModelosSection />
        <AudienceSection />
        <CtaBannerSection />
        <FaqSection />
        <MessageReinforcementSection />
        <CtaFinalSection />
      </main>

      <Footer />
    </div>
  );
}
