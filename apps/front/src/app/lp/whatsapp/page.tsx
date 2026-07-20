import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  title: 'Adapte seu Currículo Agora — Resultado em Minutos | Applin',
  description:
    'Cole a descrição da vaga, envie seu currículo e receba uma versão adaptada antes de fechar o WhatsApp. Score ATS grátis.',
  robots: { index: false, follow: true },
};

export default function LpWhatsappPage() {
  return <LpPageClient variant="whatsapp" />;
}
