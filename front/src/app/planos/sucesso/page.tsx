'use client';

import { Suspense, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../../store/authStore';

function SucessoContent() {
  const router = useRouter();

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      router.replace('/curriculos');
    }, 4000);

    const syncSession = async () => {
      await useAuthStore.getState().fetchMe();
      await useAuthStore.getState().fetchCredits();

      // Webhook do pagamento pode chegar alguns segundos após o redirect.
      for (let attempt = 0; attempt < 4; attempt += 1) {
        await new Promise((resolve) => {
          window.setTimeout(resolve, 700);
        });
        await useAuthStore.getState().fetchCredits();
      }
    };

    void syncSession();
    return () => window.clearTimeout(timeoutId);
  }, [router]);

  return null;
}

export default function SucessoPage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center px-4 sm:px-6">
      <Suspense>
        <SucessoContent />
      </Suspense>
      <div className="w-full space-y-4 rounded-xl border border-border bg-card p-8 text-center shadow-sm">
        <h1 className="text-3xl font-semibold">Pagamento aprovado</h1>
        <p className="text-sm text-muted-foreground">
          Estamos atualizando seus créditos. Você será redirecionado em instantes.
        </p>
      </div>
    </div>
  );
}
