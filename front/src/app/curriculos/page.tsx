'use client';

import Footer from '@/components/layout/Footer';
import ResumeGenerationSession from '@/components/curriculos/ResumeGenerationSession';
import ComoFuncionaSection from '@/components/landing/ComoFuncionaSection';
import PrecosSection from '@/components/landing/PrecosSection';
import AIEngineSection from '@/components/landing/AIEngineSection';
import TestimonialsSection from '@/components/landing/Testimonials';
import ModelosSection from '@/components/landing/ModelosSection';
import FaqSection from '@/components/landing/FaqSection';
import CtaFinalSection from '@/components/landing/CtaFinalSection';
import SocialProofBar from '@/components/landing/SocialProofBar';
import BeforeAfterComparison from '@/components/landing/BeforeAfterComparison';
import Header from "@/components/layout/Header";

export default function CurriculosPage() {
  return (
    <main className="flex min-h-screen flex-col bg-[#0A0F14] font-sans text-white">
      
      <Header />

      <ResumeGenerationSession />

      <SocialProofBar />
      <ComoFuncionaSection />
      <BeforeAfterComparison />

      <PrecosSection />
      <AIEngineSection />
      <TestimonialsSection />
      <ModelosSection />
      <FaqSection />
      <CtaFinalSection />

      <Footer />
    </main>
  );
}
