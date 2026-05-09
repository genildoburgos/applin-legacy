'use client';

import RootHeader from '@/components/layout/RootHeader';
import Footer from '@/components/layout/Footer';
import AtsEducationSection from '@/components/landing/AtsEducationSection';
import BeforeAfterComparison from '@/components/landing/BeforeAfterComparison';
import ComoFuncionaSection from '@/components/landing/ComoFuncionaSection';
import CtaFinalSection from '@/components/landing/CtaFinalSection';
import DorSection from '@/components/landing/DorSection';
import FaqSection from '@/components/landing/FaqSection';
import HeroSection from '@/components/landing/HeroSection';
import ImprovementsSection from '@/components/landing/ImprovementsSection';
import ManualVsApplinSection from '@/components/landing/ManualVsApplinSection';
import ModelosSection from '@/components/landing/ModelosSection';
import PrecosSection from '@/components/landing/PrecosSection';
import ProofOfValueSection from '@/components/landing/ProofOfValueSection';
import TransparencySection from '@/components/landing/TransparencySection';

export default function LandingPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <RootHeader />

      <main>
        <HeroSection />

        <ProofOfValueSection />
        <DorSection />
        <ComoFuncionaSection />
        <BeforeAfterComparison />
        <ModelosSection />
        <ManualVsApplinSection />
        <ImprovementsSection />
        <AtsEducationSection />
        <TransparencySection />
        <PrecosSection />
        <FaqSection />
        <CtaFinalSection />
      </main>

      <Footer />
    </div>
  );
}
