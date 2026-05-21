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

const PricingSection = dynamic(() => import('@/components/landing/PricingSection'), {
  ssr: false,
  loading: () => (
    <section className="py-24 md:py-32">
      <div className="mx-auto h-[400px] max-w-7xl animate-pulse rounded-xl bg-muted/35 px-4 sm:px-6 lg:px-8" />
    </section>
  ),
});

type HeroVariant = 'A' | 'B';

function readOrCreateVariant(key: string): HeroVariant {
  if (typeof window === 'undefined') return 'A';
  const stored = window.localStorage.getItem(key);
  if (stored === 'A' || stored === 'B') return stored;
  const assigned: HeroVariant = Math.random() < 0.5 ? 'A' : 'B';
  window.localStorage.setItem(key, assigned);
  return assigned;
}

export default function LandingPage() {
  const [heroVariant] = useState<HeroVariant>(() =>
    readOrCreateVariant(HERO_VARIANT_KEY),
  );
  const hasTrackedVisitRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const assignedVariant = readOrCreateVariant(HERO_VARIANT_KEY);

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
        <PricingSection />
        <CtaBannerSection />
        <FaqSection />
        <MessageReinforcementSection />
        <CtaFinalSection />
      </main>

      <Footer />
    </div>
  );
}
