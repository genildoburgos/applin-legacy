'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function FalhaPage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center px-4 sm:px-6">
      <div className="w-full space-y-4 rounded-xl border border-border bg-card p-8 text-center shadow-sm">
        <h1 className="text-3xl font-semibold">Pagamento não concluído</h1>
        <p className="text-sm text-muted-foreground">
          Você pode tentar novamente ou escolher outro plano.
        </p>
        <Button asChild variant="brand">
          <Link href="/curriculos/planos">Voltar aos planos</Link>
        </Button>
      </div>
    </div>
  );
}
