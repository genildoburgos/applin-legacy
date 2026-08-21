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
    <div data-theme="obsidian" className="dark min-h-screen bg-[#06101e] text-slate-100 flex flex-col selection:bg-[#f5b700]/30 selection:text-white">
      {/* Header dedicado (conforme layout enviado) */}
      <KitHeader />

      <main className="flex-1">
        {/* 1. Hero com Captura Direta de E-mail e Mockup Visual */}
        <KitHeroAragon />

        {/* 2. Prova Social e Comparativo Antes/Depois */}
        <KitSocialProofAndComparison />

        {/* 3. Módulos e Serviços Inclusos no Kit */}
        <KitServicesGrid />

        {/* 4. Planos Transparentes e Pagamento Único */}
        <PricingSection />

        {/* 5. Garantias, Perguntas Frequentes e CTA Final */}
        <KitFaqAndGuarantees />
      </main>

      {/* Footer dedicado */}
      <KitFooter />

      {/* Modal interativo do fluxo canvas */}
      <KitCandidaturaModal />
    </div>
  );
}
