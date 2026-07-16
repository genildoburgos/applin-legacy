import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  metadataBase: new URL('https://app.applin.com.br'),
  title: 'Currículo em Inglês Otimizado com IA | Applin',
  description:
    'Conquiste vagas remotas ou em multinacionais. A IA traduz e formata seu currículo para o padrão internacional (US/UK) com score ATS e palavras-chave. Teste grátis.',
  alternates: {
    canonical: '/curriculo-em-ingles',
  },
  robots: { index: true, follow: true },
};

export default function InglesLpPage() {
  return <LpPageClient variant="ingles" />;
}
