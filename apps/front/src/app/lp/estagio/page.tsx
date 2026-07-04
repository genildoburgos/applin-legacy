import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  metadataBase: new URL('https://app.applin.com.br'),
  title: 'Currículo para Estágio Otimizado com IA | Applin',
  description:
    'Sem experiência? A IA traduz projetos acadêmicos e habilidades comportamentais na linguagem que o RH procura para vagas de estágio e trainee. Teste grátis.',
  alternates: {
    canonical: '/curriculo-para-estagio',
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Currículo para Estágio Otimizado com IA | Applin',
    description:
      'Destaque seu potencial mesmo sem experiência. A IA adapta seu currículo para vagas de estágio com score ATS gratuito.',
    url: '/curriculo-para-estagio',
  },
};

export default function LpEstagioPage() {
  return <LpPageClient variant="estagio" />;
}
