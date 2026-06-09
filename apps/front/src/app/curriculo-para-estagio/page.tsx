import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  metadataBase: new URL('https://app.applin.com.br'),
  title: 'Currículo para Estágio Otimizado com IA | Applin',
  description:
    'Sem experiência? Crie o currículo perfeito para sua vaga de estágio ou trainee. A IA traduz seus projetos e potencial no formato ideal para o RH.',
  alternates: {
    canonical: '/curriculo-para-estagio',
  },
  robots: { index: true, follow: true },
};

export default function EstagioPage() {
  return <LpPageClient variant="estagio" />;
}
