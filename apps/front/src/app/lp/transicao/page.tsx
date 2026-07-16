import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  metadataBase: new URL('https://app.applin.com.br'),
  title: 'Currículo para Transição de Carreira com IA | Applin',
  description:
    'Quer mudar de área sem começar do zero? A IA do Applin identifica suas habilidades transferíveis e adapta seu currículo para a nova profissão. Teste grátis.',
  alternates: {
    canonical: '/curriculo-transicao-de-carreira',
  },
  robots: { index: true, follow: true },
};

export default function TransicaoLpPage() {
  return <LpPageClient variant="transicao" />;
}
