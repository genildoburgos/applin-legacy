import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  metadataBase: new URL('https://app.applin.com.br'),
  title: 'Currículo para Programador Júnior com IA | Applin',
  description:
    'Adapte seu currículo tech para a stack da vaga e fure a bolha de vagas Júnior. Destaque os projetos corretos e aumente seu match.',
  alternates: {
    canonical: '/curriculo-programador-junior',
  },
  robots: { index: true, follow: true },
};

export default function JuniorPage() {
  return <LpPageClient variant="junior" />;
}
