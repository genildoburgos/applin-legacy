'use client';

import Footer from '@/components/layout/Footer';
import CurriculosHeader from "@/components/layout/CurriculosHeader";
import ResumeGenerationSession from '@/components/curriculos/ResumeGenerationSession';
import DorSection from '@/components/landing/DorSection';
import BeforeAfterComparison from '@/components/landing/BeforeAfterComparison';
import ComoFuncionaSection from '@/components/landing/ComoFuncionaSection';
import ImprovementsSection from '@/components/landing/ImprovementsSection';
import AtsEducationSection from '@/components/landing/AtsEducationSection';
import AudienceSection from '@/components/landing/AudienceSection';
import TransparencySection from '@/components/landing/TransparencySection';
import ModelosSection from '@/components/landing/ModelosSection';
import ProofOfValueSection from '@/components/landing/ProofOfValueSection';
import ObjectionsSection from '@/components/landing/ObjectionsSection';
import PrecosSection from '@/components/landing/PrecosSection';
import ManualVsApplinSection from '@/components/landing/ManualVsApplinSection';
import FaqSection from '@/components/landing/FaqSection';
import CtaFinalSection from '@/components/landing/CtaFinalSection';

export default function CurriculosPage() {
  return (
    <main className="flex min-h-screen flex-col overflow-x-hidden bg-background font-sans text-foreground">
      <CurriculosHeader />
      
      <ResumeGenerationSession />

      <DorSection />
      <BeforeAfterComparison />
      <ComoFuncionaSection />
      <ImprovementsSection />
      <AtsEducationSection />
      <AudienceSection />
      <TransparencySection />
      <ModelosSection />
      <ProofOfValueSection />
      <ObjectionsSection />
      <PrecosSection />
      <ManualVsApplinSection />
      <FaqSection />
      <CtaFinalSection />
      
      <Footer />
    </main>
  );
}
