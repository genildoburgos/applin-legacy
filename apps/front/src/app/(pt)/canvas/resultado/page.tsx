import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'Resultado da Otimização | Applin',
  description: 'Confira a compatibilidade do seu currículo com a vaga e as melhorias identificadas.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function ResultadoPage() {
  redirect('/servicos');
}
