'use client';

import { Button } from '@/components/ui/button';
import { CreditCard } from 'lucide-react';

export function PaywallState() {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <div className="mb-6 rounded-full bg-brand/10 p-6 text-brand">
        <CreditCard size={48} />
      </div>
      <h2 className="mb-2 text-2xl font-bold">Seus créditos acabaram</h2>
      <p className="mb-8 max-w-md text-muted-foreground">
        Para gerar e exportar novos currículos, você precisa adquirir créditos ou assinar um plano.
      </p>
      <Button size="lg" variant="brand" onClick={() => {/* TODO: Implement checkout */}}>
        Comprar Créditos
      </Button>
    </div>
  );
}
