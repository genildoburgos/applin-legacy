'use client';

import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';

export function EmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <div className="mb-6 rounded-full bg-brand/10 p-6 text-brand">
        <PlusCircle size={48} />
      </div>
      <h2 className="mb-2 text-2xl font-bold">Nenhum currículo encontrado</h2>
      <p className="mb-8 max-w-md text-muted-foreground">
        Você ainda não gerou nenhum currículo otimizado. Comece agora enviando seu currículo e a descrição da vaga.
      </p>
      <Button asChild size="lg" variant="brand">
        <Link href="/app?state=GENERATING">Gerar meu primeiro currículo</Link>
      </Button>
    </div>
  );
}
