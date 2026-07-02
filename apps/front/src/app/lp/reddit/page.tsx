import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  metadataBase: new URL('https://app.applin.com.br'),
  title: 'Seu CV Bom Está Sendo Filtrado por Regex Ruim | Applin',
  description:
    'Keyword matching contra ATS. Cole a JD, suba o PDF e veja o score de aderência subir. Preview grátis, download por R$ 9,90.',
  robots: { index: false, follow: false },
};

export default function RedditPage() {
  return <LpPageClient variant="reddit" />;
}
