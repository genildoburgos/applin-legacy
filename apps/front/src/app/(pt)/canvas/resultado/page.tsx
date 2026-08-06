import type { Metadata } from 'next';
import { Suspense } from 'react';
import ResultFlow from '@/components/canvas/ResultFlow';
import { CanvasShell } from '@/features/canvas/shell';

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
    <CanvasShell>
      <Suspense fallback={
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent" />
        </div>
      }>
        <ResultFlow />
      </Suspense>
    </CanvasShell>
  );
}
