import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  metadataBase: new URL('https://app.applin.com.br'),
  title: 'Currículo Aprovado no ATS do LinkedIn | Applin',
  description:
    'Candidatando-se no LinkedIn sem retorno? A IA analisa sua vaga, reescreve seu currículo e entrega um score ATS completo. Grátis para testar. Download por R$ 9,90.',
  robots: { index: false, follow: false },
};

export default function LpLinkedinPage() {
  return <LpPageClient variant="linkedin" />;
}
