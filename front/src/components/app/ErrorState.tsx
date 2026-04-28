'use client';

import { Button } from '@/components/ui/button';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useRouter } from 'next/navigation';

interface ErrorStateProps {
  error: string | null;
}

export function ErrorState({ error }: ErrorStateProps) {
  const router = useRouter();
  const setFsmState = useCurriculosFlowStore((s) => s.setFsmState);

  const handleRetry = () => {
    setFsmState('BOOTSTRAPPING');
    router.push('/app?state=GENERATING');
  };

  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <h2 className="mb-2 text-2xl font-bold text-destructive">Ops! Algo deu errado</h2>
      <p className="mb-8 max-w-md text-muted-foreground">{error || 'Um erro inesperado ocorreu.'}</p>
      <Button variant="outline" onClick={handleRetry}>
        Tentar novamente
      </Button>
    </div>
  );
}
