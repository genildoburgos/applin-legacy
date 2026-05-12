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

  const contextualLabel =
    fsmState === 'ANALYZING'
      ? 'Analisando dados'
      : fsmState === 'RENDERING'
        ? 'Finalizando'
        : 'Otimizando currículo';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex min-h-[60vh] flex-col items-center justify-center py-12"
    >
      <div className="mb-10 text-center space-y-2">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand/80">
          {contextualLabel}
        </p>
        <h2 className="text-xl font-medium tracking-tight text-foreground">
          Sua nova versão está sendo preparada
        </h2>
      </div>

      <div className="w-full max-w-sm">
        <ProcessLogAnimation state={getAnimationState()} />
      </div>

      <div className="mt-12 flex flex-col items-center gap-6">
        {onCancel ? (
          <Button variant="ghost" size="sm" onClick={onCancel} className="text-xs text-muted-foreground hover:text-foreground">
            Cancelar processo
          </Button>
        ) : null}
      </div>
    </motion.div>
  );
}
