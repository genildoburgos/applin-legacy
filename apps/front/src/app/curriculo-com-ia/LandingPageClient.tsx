'use client';

import { useEffect, useState } from 'react';
import RootHeader from '@/components/layout/RootHeader';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/landing/HeroSection';
import SocialProofBar from '@/components/landing/SocialProofBar';
import DorSection from '@/components/landing/DorSection';
import BeforeAfterComparison from '@/components/landing/BeforeAfterComparison';
import ProofOfValueSection from '@/components/landing/ProofOfValueSection';
import CtaBannerSection from '@/components/landing/CtaBannerSection';
import ComoFuncionaSection from '@/components/landing/ComoFuncionaSection';
import ModelosSection from '@/components/landing/ModelosSection';
import AudienceSection from '@/components/landing/AudienceSection';
import TipsSection from '@/components/landing/TipsSection';
import TestimonialsSection from '@/components/landing/Testimonials';
import MessageReinforcementSection from '@/components/landing/MessageReinforcementSection';
import FaqSection from '@/components/landing/FaqSection';
import CtaFinalSection from '@/components/landing/CtaFinalSection';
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
        {/* 1 — Hero com social proof numérico */}
        <HeroSection variant={variants.heroVariant} flowVariant={variants.flowVariant} />
        {/* 2 — Frase memorável + logos */}
        <SocialProofBar />
        {/* 3 — Problema: currículo genérico elimina */}
        <DorSection />
        {/* 4 — Antes e depois */}
        <BeforeAfterComparison />
        {/* 5 — Métricas de impacto */}
        <ProofOfValueSection />
        {/* Banner CTA intermediário */}
        <CtaBannerSection />
        {/* 6 — Como funciona */}
        <ComoFuncionaSection />
        {/* 7 — Modelos de currículo */}
        <ModelosSection />
        {/* 8 — Iniciantes e estagiários */}
        <AudienceSection />
        {/* 9 — Dicas rápidas educativas */}
        <TipsSection />
        {/* 10 — Depoimentos */}
        <TestimonialsSection />
        {/* 11 — Checklist antes de aplicar */}
        <MessageReinforcementSection />
        {/* 12 — FAQ */}
        <FaqSection />
        {/* 13 — CTA final */}
        <CtaFinalSection />
      </main>

      <Footer />
    </div>
  );
}
