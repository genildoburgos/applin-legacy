import Header from "@/components/layout/Header";
import HeroSection from "@/components/landing/HeroSection";
import ComoFuncionaSection from "@/components/landing/ComoFuncionaSection";
import AIEngineSection from "@/components/landing/AIEngineSection";
import Testimonials from "@/components/landing/Testimonials";
import ModelosSection from "@/components/landing/ModelosSection";
import PrecosSection from "@/components/landing/PrecosSection";
import FaqSection from "@/components/landing/FaqSection";
import CtaFinalSection from "@/components/landing/CtaFinalSection";
import Footer from "@/components/layout/Footer";

export default function CurriculosPage() {
  return (
    <main className="flex min-h-screen flex-col bg-[#0A0F14] font-sans text-white">
      <Header variant="cv" />
      <HeroSection />
      <ComoFuncionaSection />
      <PrecosSection />
      <AIEngineSection />
      <Testimonials />
      <ModelosSection />
      <FaqSection />
      <CtaFinalSection />
      <Footer variant="cv" />
    </main>
  );
}
