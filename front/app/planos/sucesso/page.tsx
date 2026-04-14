'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '../../../store/authStore';

function SucessoContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      router.replace('/gerar');
    }, 4000);

    const syncSession = async () => {
      const token = searchParams.get('access_token');
      if (token) {
        useAuthStore.getState().setAccessToken(token);
      }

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
  }, [router, searchParams]);

  return null;
}

export default function SucessoPage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      <Suspense>
        <SucessoContent />
      </Suspense>
      <h1 className="text-3xl font-semibold">Pagamento aprovado</h1>
      <p className="text-sm text-muted-foreground">
        Estamos atualizando seus créditos. Você será redirecionado em instantes.
      </p>
    </div>
  );
}