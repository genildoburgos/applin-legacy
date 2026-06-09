import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  metadataBase: new URL('https://app.applin.com.br'),
  title: 'Adapte seu Currículo para a Vaga | Applin',
  description:
    'Cole a descrição da vaga, envie seu currículo e receba uma versão adaptada em minutos. Score ATS grátis. Download por R$ 9,90.',
  robots: { index: false, follow: false },
};

export default function LpWhatsappPage() {
  return <LpPageClient variant="whatsapp" />;
}
