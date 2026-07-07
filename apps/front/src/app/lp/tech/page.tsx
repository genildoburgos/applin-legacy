import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  metadataBase: new URL('https://app.applin.com.br'),
  title: 'ATS Score Engine: Como a IA Calcula Aderência | Applin',
  description:
    'Extração de keywords via NLP, matching semântico e reescrita contextual. Veja o score de aderência em tempo real — sem cadastro, sem paywall no preview.',
  alternates: {
    canonical: '/lp/tech',
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'ATS Score Engine: Como a IA Calcula Aderência | Applin',
    description:
      'Keyword extraction, scoring por seção e output ATS-safe. Teste a engine gratuitamente.',
    url: '/lp/tech',
  },
};

export default function LpTechPage() {
  return <LpPageClient variant="tech" />;
}
