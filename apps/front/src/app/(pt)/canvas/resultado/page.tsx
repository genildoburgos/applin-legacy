import type { Metadata } from 'next';
import { Suspense } from 'react';
import CanvasFooter from '@/components/canvas/CanvasFooter';
import ResultFlow from '@/components/canvas/ResultFlow';
import ResultadoHeader from './ResultadoHeader';

export const metadata: Metadata = {
  title: 'Resultado da Otimização | Applin',
  description: 'Confira a compatibilidade do seu currículo com a vaga e as melhorias identificadas.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function ResultadoPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <ResultadoHeader />

      <main className="flex-1 container mx-auto max-w-7xl px-4 pt-24 pb-12 sm:px-6 lg:px-8">
        <Suspense fallback={
          <div className="flex h-64 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent" />
          </div>
        }>
          <ResultFlow />
        </Suspense>
      </main>
      <CanvasFooter />
    </div>
  );
}
