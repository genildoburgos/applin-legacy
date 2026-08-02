import type { Metadata } from 'next';
import AssistantPageClient from './AssistantPageClient';

export const metadata: Metadata = {
  title: 'Assistente de Currículo ATS | Applin',
  description: 'Converse com o nosso assistente para encontrar a melhor jornada de otimização para o seu currículo.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function AssistantPage() {
  return <AssistantPageClient />;
}
