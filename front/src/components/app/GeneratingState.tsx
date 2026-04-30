'use client';

import ProcessLogAnimation from '@/components/curriculos/ProcessLogAnimation';
import { CurriculosFlowState } from '@/store/curriculosFlowStore';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

interface GeneratingStateProps {
  fsmState: CurriculosFlowState;
  onCancel?: () => void;
}

type AnimationState = 'ANALYZING' | 'GENERATING' | 'RENDERING' | 'ERROR' | 'SUCCESS';

export function GeneratingState({ fsmState, onCancel }: GeneratingStateProps) {
  // Mapeamento seguro para os estados da animacao
  const getAnimationState = (): AnimationState => {
    switch (fsmState) {
      case 'ANALYZING': return 'ANALYZING';
      case 'GENERATING': return 'GENERATING';
      case 'RENDERING': return 'RENDERING';
      case 'ERROR': return 'ERROR';
      default: return 'ANALYZING';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex min-h-[70vh] flex-col items-center justify-center py-10"
    >
      <div className="mb-8 text-center space-y-2">
        <h2 className="text-2xl font-black tracking-tight text-foreground uppercase italic">Otimizando sua Carreira</h2>
        <p className="text-sm text-muted-foreground uppercase tracking-widest font-medium">Nossa IA esta trabalhando na sua aprovacao</p>
        <p className="text-xs text-muted-foreground/80">A geracao do curriculo dura em media 30 segundos.</p>
      </div>

      <ProcessLogAnimation state={getAnimationState()} />

      <div className="mt-12 flex flex-col items-center gap-2">
        {onCancel ? (
          <Button variant="outline" size="sm" onClick={onCancel}>
            Cancelar geracao
          </Button>
        ) : null}
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground/50">Powered by Applin Intelligence</p>
      </div>
    </motion.div>
  );
}
