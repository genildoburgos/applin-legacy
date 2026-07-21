import type { Metadata } from 'next';
import RelatedResumeGuides from '@/components/seo/RelatedResumeGuides';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  title: 'Currículo para Primeiro Emprego com IA | Applin',
  description:
    'Sem experiência profissional anterior? Crie um currículo focado em projetos, cursos e habilidades para vagas de Jovem Aprendiz ou auxiliar de entrada. Teste grátis.',
  alternates: {
    canonical: '/curriculo-primeiro-emprego',
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Currículo para Primeiro Emprego com IA | Applin',
    description:
      'Sem experiência profissional anterior? Crie um currículo focado em projetos, cursos e habilidades para vagas de Jovem Aprendiz ou auxiliar de entrada. Teste grátis.',
    url: '/curriculo-primeiro-emprego',
    type: 'website',
    siteName: 'Applin',
    locale: 'pt_BR',
  },
};

export default function PrimeiroEmpregoPage() {
  return (
    <LpPageClient variant="primeiro-emprego">
      <RelatedResumeGuides currentPath="/curriculo-primeiro-emprego" />
    </LpPageClient>
  );
}
