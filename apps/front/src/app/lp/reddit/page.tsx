import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  metadataBase: new URL('https://app.applin.com.br'),
  title: 'Hackeie o ATS: Otimize seu CV | Applin',
  description:
    'A injeção de keywords perfeita para furar o bloqueio dos ATS bots. Teste a IA gratuitamente e veja o score subir.',
  robots: { index: false, follow: false },
};

export default function RedditPage() {
  return <LpPageClient variant="reddit" />;
}
