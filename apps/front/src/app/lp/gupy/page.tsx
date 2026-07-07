import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  metadataBase: new URL('https://app.applin.com.br'),
  title: 'Currículo Otimizado para Gupy e Kenoby | Applin',
  description:
    'Aumente seu Match na Gupy com injeção inteligente de palavras-chave. A IA analisa a vaga e reescreve seu currículo para dar match no ATS. Teste grátis.',
  alternates: {
    canonical: '/curriculo-ats-gupy',
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Currículo Otimizado para Gupy e Kenoby | Applin',
    description:
      'O segredo da Gupy é o mapeamento de keywords. Nossa IA faz isso por você em minutos.',
    url: '/curriculo-ats-gupy',
  },
};

export default function LpGupyPage() {
  return <LpPageClient variant="gupy" />;
}
