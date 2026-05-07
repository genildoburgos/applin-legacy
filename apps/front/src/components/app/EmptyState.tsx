'use client';

import { Button } from '@/components/ui/button';
import { Files, PlusCircle, Sparkles } from 'lucide-react';
import Link from 'next/link';

interface EmptyStateProps {
  onCreateNew?: () => void;
}

export function EmptyState({ onCreateNew }: EmptyStateProps) {
  return (
    <div className="animate-in fade-in zoom-in duration-500 flex min-h-[500px] flex-col items-center justify-center px-4 py-10 text-center sm:py-12">
      <div className="relative mb-7 sm:mb-8">
        <div className="absolute -right-2 -top-2 z-10 rounded-full bg-brand p-2 text-white shadow-lg animate-bounce">
          <Sparkles size={18} />
        </div>
        <div className="rounded-3xl border border-brand/10 bg-brand/5 p-8 text-brand shadow-inner sm:p-10">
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
            className="h-14 w-full px-6 font-bold shadow-xl shadow-brand/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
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
            className="h-14 w-full px-6 font-bold shadow-xl shadow-brand/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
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