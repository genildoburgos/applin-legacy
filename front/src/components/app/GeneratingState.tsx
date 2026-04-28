'use client';

import ProcessLogAnimation from '@/components/curriculos/ProcessLogAnimation';
import { CurriculosFlowState } from '@/store/curriculosFlowStore';

interface GeneratingStateProps {
  fsmState: CurriculosFlowState;
}

export function GeneratingState({ fsmState }: GeneratingStateProps) {
  const isGenerating = fsmState === 'GENERATING';
  
  // O componente ProcessLogAnimation espera estados específicos para exibir os logs.
  // Usamos 'ANALYZING' como fallback para exibir a animação de logs durante a geração.
  const animationState = (fsmState === 'GENERATING' || fsmState === 'ANALYZING' || fsmState === 'RENDERING' || fsmState === 'BOOTSTRAPPING') 
    ? 'ANALYZING' 
    : 'ERROR';

  return (
    <div className="flex h-full flex-col items-center justify-center space-y-8">
      <ProcessLogAnimation state={animationState as "ANALYZING" | "ERROR"} />
      <p className="text-muted-foreground animate-pulse">
        {isGenerating ? 'Gerando sua versão otimizada...' : 'Analisando vaga e currículo...'}
      </p>
    </div>
  );
}
