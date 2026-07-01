'use client';

import { useState, useEffect } from 'react';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Progressive loading messages shown during resume generation.
 * Purely time-based (no API dependency) — messages rotate to keep the user engaged.
 * Timings are calibrated to the real pipeline:
 *   Extract (~12s) → Optimize (~17s) → done (~30s total)
 */

const STEPS = [
  {
    label: 'Extraindo dados do currículo',
    description: 'Identificando experiências, habilidades e formação...',
    durationMs: 5000,
  },
  {
    label: 'Mapeando requisitos da vaga',
    description: 'Analisando palavras-chave e competências exigidas...',
    durationMs: 5000,
  },
  {
    label: 'Otimizando para sistemas ATS',
    description: 'Reescrevendo tópicos para maximizar compatibilidade...',
    durationMs: 7000,
  },
  {
    label: 'Adaptando linguagem e métricas',
    description: 'Quantificando resultados e ajustando termos estratégicos...',
    durationMs: 7000,
  },
  {
    label: 'Finalizando currículo otimizado',
    description: 'Revisando estrutura e formatação final...',
    durationMs: 10000,
  },
];

export default function GeneratingSteps() {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (currentStep >= STEPS.length - 1) return;

    const timer = setTimeout(() => {
      setCurrentStep((prev) => prev + 1);
    }, STEPS[currentStep].durationMs);

    return () => clearTimeout(timer);
  }, [currentStep]);

  return (
    <div className="flex aspect-[1/1.414] w-full flex-col items-center justify-center rounded-lg border border-border bg-surface/50 p-8 text-center">
      <Loader2 className="mb-6 h-10 w-10 animate-spin text-brand" />

      <div className="w-full max-w-xs space-y-3">
        {STEPS.map((step, index) => {
          const isCompleted = index < currentStep;
          const isActive = index === currentStep;
          const isHidden = index > currentStep;

          if (isHidden) return null;

          return (
            <div
              key={step.label}
              className={cn(
                'flex items-start gap-2 text-left transition-opacity duration-300',
                isActive ? 'opacity-100' : 'opacity-50',
              )}
            >
              <div className="mt-0.5 shrink-0">
                {isCompleted ? (
                  <CheckCircle2 size={14} className="text-emerald-500" />
                ) : (
                  <div className="h-3.5 w-3.5 rounded-full border-2 border-brand animate-pulse" />
                )}
              </div>
              <div>
                <p
                  className={cn(
                    'text-xs font-medium',
                    isActive ? 'text-foreground' : 'text-muted-foreground',
                  )}
                >
                  {step.label}
                </p>
                {isActive && (
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {step.description}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
