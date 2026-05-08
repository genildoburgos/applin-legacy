'use client';

import { useEffect, useMemo, useState } from 'react';
import ProcessLogAnimation from '@/components/curriculos/ProcessLogAnimation';
import { CurriculosFlowState } from '@/store/curriculosFlowStore';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

interface GeneratingStateProps {
  fsmState: CurriculosFlowState;
  onCancel?: () => void;
}

type AnimationState = 'ANALYZING' | 'GENERATING' | 'RENDERING' | 'ERROR' | 'SUCCESS';

const GENERATING_MICRO_COPY = [
  'Lendo descricao da vaga...',
  'Extraindo palavras-chave para ATS...',
  'Alinhando experiencias com os requisitos...',
  'Ajustando formatacao para ATS...',
] as const;

const ANALYZING_MICRO_COPY = [
  'Conferindo dados enviados...',
  'Validando estrutura do curriculo base...',
] as const;

const RENDERING_MICRO_COPY = [
  'Montando a versao final para revisao...',
  'Preparando preview em alta fidelidade...',
] as const;

export function GeneratingState({ fsmState, onCancel }: GeneratingStateProps) {
  const [microCopyIndex, setMicroCopyIndex] = useState(0);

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

  const microCopyPool = useMemo(() => {
    if (fsmState === 'GENERATING') return GENERATING_MICRO_COPY;
    if (fsmState === 'RENDERING') return RENDERING_MICRO_COPY;
    return ANALYZING_MICRO_COPY;
  }, [fsmState]);

  useEffect(() => {
    if (microCopyPool.length <= 1) return;
    const interval = window.setInterval(() => {
      setMicroCopyIndex((prev) => (prev + 1) % microCopyPool.length);
    }, 2400);

    return () => window.clearInterval(interval);
  }, [microCopyPool]);

  const contextualLabel =
    fsmState === 'ANALYZING'
      ? 'Analisando insumos'
      : fsmState === 'RENDERING'
        ? 'Finalizando renderizacao'
        : 'Gerando versao otimizada';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex min-h-[70vh] flex-col items-center justify-center py-10"
    >
      <div className="mb-8 text-center space-y-2">
        <p className="inline-flex rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand">
          {contextualLabel}
        </p>
        <h2 className="text-2xl font-black tracking-tight text-foreground uppercase italic">Otimizando seu curriculo</h2>
        <p className="text-sm text-muted-foreground uppercase tracking-widest font-medium">
          Nossa IA esta trabalhando com foco em aderencia ATS
        </p>
        <p className="text-xs text-muted-foreground/80">{microCopyPool[microCopyIndex % microCopyPool.length]}</p>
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
