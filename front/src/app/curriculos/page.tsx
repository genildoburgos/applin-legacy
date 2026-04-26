'use client';

import Footer from '@/components/layout/Footer';
import ComoFuncionaSection from '@/components/landing/ComoFuncionaSection';
import AIEngineSection from '@/components/landing/AIEngineSection';
import FaqSection from '@/components/landing/FaqSection';
import CtaFinalSection from '@/components/landing/CtaFinalSection';
import SocialProofBar from '@/components/landing/SocialProofBar';
import BeforeAfterComparison from '@/components/landing/BeforeAfterComparison';
import CurriculosHeader from "@/components/layout/CurriculosHeader";
import ResumeGenerationSession from '@/components/curriculos/ResumeGenerationSession';
import DorSection from '@/components/landing/DorSection';
import ModelosSection from '@/components/landing/ModelosSection';
import PrecosSection from '@/components/landing/PrecosSection';

export default function CurriculosPage() {
  return (
    <main className="flex min-h-screen flex-col bg-background font-sans text-foreground">
      <CurriculosHeader />
      <ResumeGenerationSession />
      <SocialProofBar />
      <DorSection />
      <ComoFuncionaSection />
      <BeforeAfterComparison />
      <AIEngineSection />
      <ModelosSection />
      <PrecosSection />
      <FaqSection />
      <CtaFinalSection />
      <Footer />
    </main>
  );
}
