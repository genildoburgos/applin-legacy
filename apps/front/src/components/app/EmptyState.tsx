'use client';

import { Button } from '@/components/ui/button';
import { Files, PlusCircle } from 'lucide-react';
import Link from 'next/link';

interface EmptyStateProps {
  onCreateNew?: () => void;
}

export function EmptyState({ onCreateNew }: EmptyStateProps) {
  return (
    <div className="animate-in fade-in duration-500 flex min-h-[500px] flex-col items-center justify-center px-4 py-10 text-center sm:py-12">
      <div className="mb-7 sm:mb-8">
        <div className="rounded-2xl border border-border bg-muted/20 p-8 text-brand sm:p-10">
          <Files size={72} className="opacity-80" />
        </div>
      </div>

      <h2 className="mb-3 text-2xl font-bold tracking-tight sm:text-3xl">Voce ainda nao tem curriculos otimizados</h2>
      <p className="mb-8 max-w-md text-base leading-relaxed text-muted-foreground sm:mb-10">
        Crie seu primeiro curriculo adaptado para uma vaga usando IA em segundos e aumente suas chances de ser chamado para entrevistas.
      </p>

      <div className="flex w-full max-w-md flex-col gap-4">
        {onCreateNew ? (
          <Button
            size="lg"
            variant="brand"
            className="h-12 w-full px-6 font-semibold shadow-soft transition-colors hover:bg-brand/85"
            onClick={onCreateNew}
          >
            <PlusCircle className="mr-2 h-5 w-5" />
            Criar meu primeiro curriculo
          </Button>
        ) : (
          <Button
            asChild
            size="lg"
            variant="brand"
            className="h-12 w-full px-6 font-semibold shadow-soft transition-colors hover:bg-brand/85"
          >
            <Link href="/app/resumes?compose=1">
              <PlusCircle className="mr-2 h-5 w-5" />
              Criar meu primeiro curriculo
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}