'use client';

import { useEffect, useState } from 'react';
import RootHeader from '@/components/layout/RootHeader';
import Footer from '@/components/layout/Footer';
import ComoFuncionaSection from '@/components/landing/ComoFuncionaSection';
import CtaFinalSection from '@/components/landing/CtaFinalSection';
import FaqSection from '@/components/landing/FaqSection';
import HeroSection from '@/components/landing/HeroSection';
import SocialProofBar from '@/components/landing/SocialProofBar';
import BeforeAfterComparison from '@/components/landing/BeforeAfterComparison';
import PrecosSection from '@/components/landing/PrecosSection';
import TestimonialsSection from '@/components/landing/Testimonials';
import { trackEvent } from '@/lib/analytics';

const HERO_VARIANT_KEY = 'lp_hero_copy_v1';
const FLOW_VARIANT_KEY = 'lp_flow_order_v1';

type HeroVariant = 'A' | 'B';
type FlowVariant = 'A' | 'B';

export default function LandingPage() {
  const [variants] = useState<{ heroVariant: HeroVariant; flowVariant: FlowVariant }>(() => {
    if (typeof window === 'undefined') {
      return { heroVariant: 'A', flowVariant: 'A' };
    }

    const readOrCreateVariant = (key: string): 'A' | 'B' => {
      const stored = window.localStorage.getItem(key);
      if (stored === 'A' || stored === 'B') return stored;
      const assigned = Math.random() < 0.5 ? 'A' : 'B';
      window.localStorage.setItem(key, assigned);
      return assigned;
    };

    return {
      heroVariant: readOrCreateVariant(HERO_VARIANT_KEY),
      flowVariant: readOrCreateVariant(FLOW_VARIANT_KEY),
    };
  });

  useEffect(() => {
    trackEvent('visitou_landing', {
      heroVariant: variants.heroVariant,
      flowVariant: variants.flowVariant,
    });
  }, [variants.flowVariant, variants.heroVariant]);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <RootHeader />

      <main>
        <HeroSection variant={variants.heroVariant} flowVariant={variants.flowVariant} />
        <SocialProofBar />
        {variants.flowVariant === 'B' ? (
          <>
            <BeforeAfterComparison />
            <ComoFuncionaSection />
          </>
        ) : (
          <>
            <ComoFuncionaSection />
            <BeforeAfterComparison />
          </>
        )}
        <PrecosSection />
        <TestimonialsSection />
        <FaqSection />
        <CtaFinalSection />
      </main>

      <Footer />
    </div>
  );
}
