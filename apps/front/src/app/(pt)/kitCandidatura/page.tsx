import type { Metadata } from 'next';
import { KitCandidaturaStartSection } from '@/features/kit-candidatura/components/KitCandidaturaStartSection';
import { HeroSection } from '@/features/kit-candidatura/components/landing/HeroSection';
import { ComoFuncionaSection } from '@/features/kit-candidatura/components/landing/ComoFuncionaSection';
import { FaqSection } from '@/features/kit-candidatura/components/landing/FaqSection';

export const metadata: Metadata = {
  title: 'Kit Candidatura — Currículo e materiais otimizados',
  description:
    'Gere seu Kit Candidatura com currículo otimizado por IA, carta de apresentação e materiais para sua candidatura.',
  robots: { index: false, follow: true },
};

export default function KitCandidaturaPage() {
  return (
    <main className="min-h-screen bg-linear-to-b from-white to-slate-50">
      <HeroSection />
      <KitCandidaturaStartSection />
      <ComoFuncionaSection />
      <FaqSection />
    </main>
  );
}
