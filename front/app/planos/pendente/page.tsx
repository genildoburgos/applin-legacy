'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Button } from '../../../components/ui/button';
import { useAuthStore } from '../../../store/authStore';

export default function PendentePage() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('access_token');
    if (token) {
      useAuthStore.getState().setAccessToken(token);
    }

    const intervalId = window.setInterval(() => {
      void useAuthStore.getState().fetchCredits();
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [searchParams]);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-semibold">Pagamento pendente</h1>
      <p className="text-sm text-muted-foreground">
        O pagamento ainda está sendo confirmado. Se você pagou via Pix, isso pode levar alguns minutos.
      </p>
      <div className="flex gap-3">
        <Button asChild>
          <Link href="/planos">Voltar aos planos</Link>
        </Button>
      </div>
    </div>
  );
}