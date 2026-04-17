'use client';

import { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/authStore';

function PendenteContent() {
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      void useAuthStore.getState().fetchCredits();
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, []);

  return null;
}

export default function PendentePage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      <Suspense>
        <PendenteContent />
      </Suspense>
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
