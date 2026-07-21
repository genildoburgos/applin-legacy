import type { Metadata } from 'next';
import RelatedResumeGuides from '@/components/seo/RelatedResumeGuides';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  title: 'Currículo para Transição de Carreira com IA | Applin',
  description:
    'Quer mudar de área sem começar do zero? A IA do Applin identifica suas habilidades transferíveis e adapta seu currículo para a nova profissão. Teste grátis.',
  alternates: {
    canonical: '/curriculo-transicao-de-carreira',
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Currículo para Transição de Carreira com IA | Applin',
    description:
      'Quer mudar de área sem começar do zero? A IA do Applin identifica suas habilidades transferíveis e adapta seu currículo para a nova profissão. Teste grátis.',
    url: '/curriculo-transicao-de-carreira',
    type: 'website',
    siteName: 'Applin',
    locale: 'pt_BR',
  },
};

export default function TransicaoPage() {
  return (
    <LpPageClient variant="transicao">
      <RelatedResumeGuides currentPath="/curriculo-transicao-de-carreira" />
    </LpPageClient>
  );
}
