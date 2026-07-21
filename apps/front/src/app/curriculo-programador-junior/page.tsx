import type { Metadata } from 'next';
import RelatedResumeGuides from '@/components/seo/RelatedResumeGuides';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  title: 'Currículo para Programador Júnior com IA | Applin',
  description:
    'Adapte seu currículo tech para a stack da vaga e fure a bolha de vagas Júnior. Destaque os projetos corretos e aumente seu match.',
  alternates: {
    canonical: '/curriculo-programador-junior',
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Currículo para Programador Júnior com IA | Applin',
    description:
      'Adapte seu currículo tech para a stack da vaga e fure a bolha de vagas Júnior. Destaque os projetos corretos e aumente seu match.',
    url: '/curriculo-programador-junior',
    type: 'website',
    siteName: 'Applin',
    locale: 'pt_BR',
  },
};

export default function JuniorPage() {
  return (
    <LpPageClient variant="junior">
      <RelatedResumeGuides currentPath="/curriculo-programador-junior" />
    </LpPageClient>
  );
}
