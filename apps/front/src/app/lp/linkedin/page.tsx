import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  metadataBase: new URL('https://app.applin.com.br'),
  title: 'Currículo Aprovado no ATS do LinkedIn | Applin',
  description:
    'A IA analisa a vaga do LinkedIn, identifica keywords críticas e reescreve seu CV para passar na triagem. Score ATS grátis. Download por R$ 9,90.',
  robots: { index: false, follow: false },
};

export default function LpLinkedinPage() {
  return <LpPageClient variant="linkedin" />;
}
