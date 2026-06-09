import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  metadataBase: new URL('https://app.applin.com.br'),
  title: 'Currículo Inteligente com Garantia | Applin',
  description:
    'Adapte seu currículo para qualquer vaga com a ajuda da nossa IA. Garantia de 7 dias e pagamento seguro.',
  robots: { index: false, follow: false },
};

export default function FacebookPage() {
  return <LpPageClient variant="facebook" />;
}
