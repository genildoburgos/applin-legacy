import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import CanvasFooter from '@/components/canvas/CanvasFooter';
import ResultFlow from '@/components/canvas/ResultFlow';
import { Logo } from '@/components/brand/Logo';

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
      {/* Aragon-style wizard header — progress at 100% */}
      <header className="fixed top-0 left-0 right-0 z-50 h-16 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link
            href="/"
            className="group flex items-center gap-2 cursor-pointer shrink-0"
            aria-label="Início"
          >
            <Logo variant="applin" locale="pt" className="h-9 w-auto text-foreground transition-opacity group-hover:opacity-90 md:hidden" />
            <Logo variant="curriculos" locale="pt" className="hidden md:block h-10 w-auto text-foreground transition-opacity group-hover:opacity-90" />
          </Link>

          {/* Progress Bar — fixed at 100% (all steps completed) */}
          <div className="flex-1 min-w-0 mx-2 sm:mx-4">
            <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-3 rounded-full overflow-hidden border border-zinc-200/10">
              <div
                className="bg-gradient-to-r from-orange-500 via-brand to-yellow-400 h-full rounded-full"
                style={{ width: '100%' }}
              />
            </div>
          </div>

          {/* New analysis link */}
          <Link
            href="/canvas?new=true"
            className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors shrink-0"
          >
            Nova análise
          </Link>
        </div>
      </header>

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
