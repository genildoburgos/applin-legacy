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
    <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center px-4 sm:px-6">
      <Suspense>
        <PendenteContent />
      </Suspense>
      <div className="w-full space-y-4 rounded-xl border border-border bg-card p-8 text-center shadow-sm">
        <h1 className="text-3xl font-semibold">Pagamento pendente</h1>
        <p className="text-sm text-muted-foreground">
          O pagamento ainda está sendo confirmado. Se você pagou via Pix, isso pode levar alguns minutos.
        </p>
        <div className="flex justify-center gap-3">
          <Button asChild variant="outline">
            <Link href="/curriculos/planos">Voltar aos planos</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
