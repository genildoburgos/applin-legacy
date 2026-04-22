import Header from "@/components/layout/Header";
import HeroSection from "@/components/landing/HeroSection";
import ComoFuncionaSection from "@/components/landing/ComoFuncionaSection";
import AIEngineSection from "@/components/landing/AIEngineSection";
// import DorSection from "@/components/landing/DorSection";
// import ProvaSection from "@/components/landing/ProvaSection";
import ModelosSection from "@/components/landing/ModelosSection";
import PrecosSection from "@/components/landing/PrecosSection";
import FaqSection from "@/components/landing/FaqSection";
import CtaFinalSection from "@/components/landing/CtaFinalSection";
import Footer from "@/components/layout/Footer";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-[#0A0F14] font-sans text-white">
      <Header />
      <HeroSection />
      <ComoFuncionaSection />
      <PrecosSection />
      <AIEngineSection />
      {/* <DorSection />
      <ProvaSection /> */}
      <ModelosSection />
      <FaqSection />
      <CtaFinalSection />
      <Footer />
    </main>
  );
}
