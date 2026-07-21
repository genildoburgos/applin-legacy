import type { Metadata } from 'next';
import RelatedResumeGuides from '@/components/seo/RelatedResumeGuides';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  title: 'Currículo para Estágio Otimizado com IA | Applin',
  description:
    'Sem experiência? Crie o currículo ideal para sua vaga de estágio ou trainee. A IA traduz seus projetos e potencial no formato ideal para o RH.',
  alternates: {
    canonical: '/curriculo-para-estagio',
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Currículo para Estágio Otimizado com IA | Applin',
    description:
      'Sem experiência? Crie o currículo ideal para sua vaga de estágio ou trainee. A IA traduz seus projetos e potencial no formato ideal para o RH.',
    url: '/curriculo-para-estagio',
    type: 'website',
    siteName: 'Applin',
    locale: 'pt_BR',
  },
};

export default function EstagioPage() {
  return (
    <LpPageClient variant="estagio">
      <RelatedResumeGuides currentPath="/curriculo-para-estagio" />
    </LpPageClient>
  );
}
