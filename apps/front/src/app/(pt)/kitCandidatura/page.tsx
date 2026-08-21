import type { Metadata } from 'next';
import { KitCandidaturaStartSection } from '@/features/kit-candidatura/components/KitCandidaturaStartSection';
import { HeroSection } from '@/features/kit-candidatura/components/landing/HeroSection';
import { ServicesSection } from '@/features/kit-candidatura/components/landing/ServicesSection';
import { AudienceSection } from '@/features/kit-candidatura/components/landing/AudienceSection';
import { TemplatesGallerySection } from '@/features/kit-candidatura/components/landing/TemplatesGallerySection';
import { ComoFuncionaSection } from '@/features/kit-candidatura/components/landing/ComoFuncionaSection';
import { BeforeAfterComparisonSection } from '@/features/kit-candidatura/components/landing/BeforeAfterComparisonSection';
import { PricingSection } from '@/features/kit-candidatura/components/landing/PricingSection';
import { GuaranteesSection } from '@/features/kit-candidatura/components/landing/GuaranteesSection';
import { FaqSection } from '@/features/kit-candidatura/components/landing/FaqSection';

export const metadata: Metadata = {
  title: 'Kit Candidatura — Currículo e Materiais Otimizados',
  description:
    'Gere seu Kit Candidatura com currículo formatado no padrão ATS, carta de apresentação formal e materiais de preparação profissional.',
  robots: { index: false, follow: true },
};

export default function KitCandidaturaPage() {
  return (
    <main className="min-h-screen bg-slate-50/50">
      <HeroSection />
      <KitCandidaturaStartSection />
      <ServicesSection />
      <AudienceSection />
      <TemplatesGallerySection />
      <ComoFuncionaSection />
      <BeforeAfterComparisonSection />
      <PricingSection />
      <GuaranteesSection />
      <FaqSection />
    </main>
  );
}




