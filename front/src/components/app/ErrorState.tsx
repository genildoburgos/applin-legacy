'use client';

import { Button } from '@/components/ui/button';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';

interface ErrorStateProps {
  error: string | null;
}

export function ErrorState({ error }: ErrorStateProps) {
  const setFsmState = useCurriculosFlowStore((s) => s.setFsmState);

  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <h2 className="mb-2 text-2xl font-bold text-destructive">Ops! Algo deu errado</h2>
      <p className="mb-8 max-w-md text-muted-foreground">{error || 'Um erro inesperado ocorreu.'}</p>
      <Button variant="outline" onClick={() => setFsmState('BOOTSTRAPPING')}>
        Tentar novamente
      </Button>
    </div>
  );
}
