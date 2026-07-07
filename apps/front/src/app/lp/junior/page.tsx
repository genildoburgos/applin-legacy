import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  metadataBase: new URL('https://app.applin.com.br'),
  title: 'Currículo Tech para Vagas Junior e Pleno | Applin',
  description:
    'Destaque as stacks corretas e fure a bolha Junior. A IA adapta seu perfil técnico para as exigências da vaga. Score ATS grátis.',
  alternates: {
    canonical: '/curriculo-programador-junior',
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Currículo Tech para Vagas Junior e Pleno | Applin',
    description:
      'Hard skills, soft skills e formatação aprovada por tech recruiters. Adaptação por IA com score ATS gratuito.',
    url: '/curriculo-programador-junior',
  },
};

export default function LpJuniorPage() {
  return <LpPageClient variant="junior" />;
}
