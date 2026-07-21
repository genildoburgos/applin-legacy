import type { Metadata } from 'next';
import LpPageClient from '@/components/landing/LpPageClient';

export const metadata: Metadata = {
  title: 'Currículo Aprovado ou Dinheiro de Volta | Applin',
  description:
    'Currículo adaptado por IA com garantia incondicional de 7 dias. Pagamento seguro via Mercado Pago. Teste grátis.',
  robots: { index: false, follow: true },
};

export default function FacebookPage() {
  return <LpPageClient variant="facebook" />;
}
