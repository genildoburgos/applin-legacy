'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';
import RootHeader from '@/components/layout/RootHeader';
import Footer from '@/components/layout/Footer';

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const status = searchParams.get('status');

  const isSuccess = status === 'success';
  const isInvalid = status === 'invalid';

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 pb-24 pt-32">
      <div className="w-full max-w-md text-center">
        {isSuccess && (
          <>
            {/* Ícone de check */}
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 ring-4 ring-emerald-500/20">
              <svg
                className="h-10 w-10 text-emerald-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <h1 className="mb-3 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
              Inscrição cancelada com sucesso
            </h1>
            <p className="mb-8 text-base text-muted-foreground leading-relaxed">
              Você não receberá mais e-mails de campanhas da Applin.
              <br />
              Seus dados permanecem seguros e você pode voltar quando quiser.
            </p>

            <div className="flex flex-col items-center gap-3">
              <Link
                href="/servicos"
                className="inline-flex items-center justify-center rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                Otimizar meu currículo
              </Link>
              <Link
                href="/"
                className="text-sm text-muted-foreground underline-offset-4 hover:underline"
              >
                Voltar para o início
              </Link>
            </div>
          </>
        )}

        {isInvalid && (
          <>
            {/* Ícone de erro */}
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-500/10 ring-4 ring-red-500/20">
              <svg
                className="h-10 w-10 text-red-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>

            <h1 className="mb-3 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
              Link inválido ou expirado
            </h1>
            <p className="mb-8 text-base text-muted-foreground leading-relaxed">
              Este link de cancelamento não é válido ou já foi utilizado.
              <br />
              Se desejar cancelar sua inscrição, clique no link presente no e-mail mais recente que
              você recebeu da Applin.
            </p>

            <Link
              href="/"
              className="text-sm text-muted-foreground underline-offset-4 hover:underline"
            >
              Voltar para o início
            </Link>
          </>
        )}

        {!isSuccess && !isInvalid && (
          <>
            {/* Estado sem parâmetro — instrução genérica */}
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber-500/10 ring-4 ring-amber-500/20">
              <svg
                className="h-10 w-10 text-amber-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20A10 10 0 0012 2z"
                />
              </svg>
            </div>

            <h1 className="mb-3 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
              Cancelar inscrição
            </h1>
            <p className="mb-8 text-base text-muted-foreground leading-relaxed">
              Para cancelar sua inscrição, use o link de cancelamento presente no rodapé dos e-mails
              que você recebeu da Applin.
            </p>

            <Link
              href="/"
              className="text-sm text-muted-foreground underline-offset-4 hover:underline"
            >
              Voltar para o início
            </Link>
          </>
        )}
      </div>
    </main>
  );
}

export default function UnsubscribePage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <RootHeader />
      <Suspense fallback={<div className="flex min-h-[70vh] items-center justify-center text-muted-foreground">Carregando...</div>}>
        <UnsubscribeContent />
      </Suspense>
      <Footer />
    </div>
  );
}
