import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  metadataBase: new URL('https://app.applin.com.br'),
  title: 'Currículo Otimizado para ATS com IA | Applin',
  description:
    'Score ATS completo grátis. A IA analisa a vaga e adapta seu currículo para passar na triagem automática. Download do PDF por apenas R$ 9,90.',
  robots: { index: false, follow: false },
};

export default function LpGooglePage() {
  return <LpPageClient variant="google" />;
}
