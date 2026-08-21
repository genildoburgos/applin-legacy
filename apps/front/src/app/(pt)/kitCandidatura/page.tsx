import type { Metadata } from 'next';
import { KitHeader } from '@/features/kit-candidatura/components/layout/KitHeader';
import { KitFooter } from '@/features/kit-candidatura/components/layout/KitFooter';
import { KitHeroAragon } from '@/features/kit-candidatura/components/landing/KitHeroAragon';
import { KitSocialProofAndComparison } from '@/features/kit-candidatura/components/landing/KitSocialProofAndComparison';
import { KitServicesGrid } from '@/features/kit-candidatura/components/landing/KitServicesGrid';
import { PricingSection } from '@/features/kit-candidatura/components/landing/PricingSection';
import { KitFaqAndGuarantees } from '@/features/kit-candidatura/components/landing/KitFaqAndGuarantees';
import { KitCandidaturaModal } from '@/features/kit-candidatura/components/KitCandidaturaModal';

export const metadata: Metadata = {
  title: 'Kit Candidatura — Currículo e Materiais Otimizados com IA',
  description:
    'Gere seu Kit Candidatura com currículo formatado no padrão ATS (Gupy, Catho), carta de apresentação e roteiro para entrevistas em PDF e Word.',
  robots: { index: false, follow: true },
};

export default function KitCandidaturaPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col selection:bg-[#f5b700]/30 selection:text-slate-900">
      {/* Header dedicado (Midnight Navy Dark) */}
      <KitHeader />

      <main className="flex-1">
        {/* 1. Hero com Captura Direta de E-mail e Mockup Visual (Midnight Navy Dark) */}
        <KitHeroAragon />

        {/* 2. Prova Social e Comparativo Antes/Depois (Aragon AI Light) */}
        <KitSocialProofAndComparison />

        {/* 3. Módulos e Serviços Inclusos no Kit (Aragon AI Light) */}
        <KitServicesGrid />

        {/* 4. Planos Transparentes e Pagamento Único (Aragon AI Light) */}
        <PricingSection />

        {/* 5. Garantias, Perguntas Frequentes e CTA Final (Aragon AI Light + Pre-Footer Dark Banner) */}
        <KitFaqAndGuarantees />
      </main>

      {/* Footer dedicado (Midnight Navy Dark) */}
      <KitFooter />

      {/* Modal interativo do fluxo canvas */}
      <KitCandidaturaModal />
    </div>
  );
}
