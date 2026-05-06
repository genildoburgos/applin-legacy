'use client';

import { Button } from '@/components/ui/button';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  error: string | null;
  onRetry?: () => void;
}

export function ErrorState({ error, onRetry }: ErrorStateProps) {
  const router = useRouter();
  const setFsmState = useCurriculosFlowStore((s) => s.setFsmState);

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    } else {
      setFsmState('BOOTSTRAPPING');
      router.push('/app?state=RESUME_LIST');
    }
  };

  const handleGoHome = () => {
    setFsmState('RESUME_LIST');
    router.push('/app');
  };

  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center text-center p-6 animate-in fade-in duration-500">
      <div className="bg-red-50 p-4 rounded-full mb-6 text-red-600">
        <AlertTriangle size={48} />
      </div>
      
      <h2 className="mb-2 text-2xl font-bold text-foreground">Ops! Algo deu errado</h2>
      <p className="mb-8 max-w-md text-muted-foreground">
        {error || 'Não foi possível carregar as informações agora. Por favor, tente novamente.'}
      </p>
      
      <div className="flex flex-col sm:flex-row gap-3">
        <Button variant="brand" onClick={handleRetry} className="h-11 px-8 font-bold">
          <RefreshCw className="mr-2 h-4 w-4" />
          Tentar novamente
        </Button>
        <Button variant="outline" onClick={handleGoHome} className="h-11 px-8 font-semibold">
          <Home className="mr-2 h-4 w-4" />
          Voltar para o início
        </Button>
      </div>
    </div>
  );
}
