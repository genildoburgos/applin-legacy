import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  title: 'Currículo para Primeiro Emprego com IA | Applin',
  description:
    'Sem experiência profissional anterior? Crie um currículo focado em projetos, cursos e habilidades para vagas de Jovem Aprendiz ou auxiliar de entrada. Teste grátis.',
  alternates: {
    canonical: '/curriculo-primeiro-emprego',
  },
  robots: { index: false, follow: true },
};

export default function PrimeiroEmpregoLpPage() {
  return <LpPageClient variant="primeiro-emprego" />;
}
