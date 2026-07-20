import type { Metadata } from 'next';
import RelatedResumeGuides from '@/components/seo/RelatedResumeGuides';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  title: 'Currículo em Inglês Otimizado com IA | Applin',
  description:
    'Conquiste vagas remotas ou em multinacionais. A IA traduz e formata seu currículo para o padrão internacional (US/UK) com score ATS e palavras-chave. Teste grátis.',
  alternates: {
    canonical: '/curriculo-em-ingles',
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Currículo em Inglês Otimizado com IA | Applin',
    description:
      'Conquiste vagas remotas ou em multinacionais. A IA traduz e formata seu currículo para o padrão internacional (US/UK) com score ATS e palavras-chave. Teste grátis.',
    url: '/curriculo-em-ingles',
    type: 'website',
    siteName: 'Applin',
    locale: 'pt_BR',
  },
};

export default function InglesPage() {
  return (
    <LpPageClient variant="ingles">
      <RelatedResumeGuides currentPath="/curriculo-em-ingles" />
    </LpPageClient>
  );
}
