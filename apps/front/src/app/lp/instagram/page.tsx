import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';
import { MICRO_SAAS_PRICE_LABEL } from '@/lib/billing';

export const metadata: Metadata = {
  metadataBase: new URL('https://app.applin.com.br'),
  title: 'Currículo com IA para Instagram | Applin',
  description:
    `Adapte seu currículo para qualquer vaga com IA. Score ATS grátis, PDF e DOCX por ${MICRO_SAAS_PRICE_LABEL}. Sem cadastro, sem assinatura.`,
  robots: { index: false, follow: false },
};

export default function LpInstagramPage() {
  return <LpPageClient variant="instagram" />;
}

