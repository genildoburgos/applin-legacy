import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  metadataBase: new URL('https://app.applin.com.br'),
  title: 'Adapte seu Currículo para a Gupy com IA | Applin',
  description:
    'Aumente seu Match na Gupy reescrevendo suas experiências com as palavras-chave exatas da vaga. Teste o seu Score ATS gratuitamente.',
  alternates: {
    canonical: '/curriculo-ats-gupy',
  },
  robots: { index: true, follow: true },
};

export default function GupyPage() {
  return <LpPageClient variant="gupy" />;
}
