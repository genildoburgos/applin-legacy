import { Check, ChevronRight } from 'lucide-react';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';

export function FlowStepper() {
  const fsmState = useCurriculosFlowStore((s) => s.fsmState);

  const isFlowState = [
    'NEW_GENERATION',
    'BOOTSTRAPPING',
    'ANALYZING',
    'GENERATING',
    'RENDERING',
    'REVIEW_MODE',
    'FINAL_GEN',
    'ERROR',
  ].includes(fsmState);

  if (!isFlowState) return null;

  const steps = [
    { id: 1, label: 'Vaga e Base', states: ['NEW_GENERATION', 'BOOTSTRAPPING', 'ERROR'] },
    { id: 2, label: 'Processando', states: ['ANALYZING', 'GENERATING', 'RENDERING'] },
    { id: 3, label: 'Revisao', states: ['REVIEW_MODE'] },
    { id: 4, label: 'Exportacao', states: ['FINAL_GEN'] },
  ];

  let currentStepId = 1;
  steps.forEach((step) => {
    if (step.states.includes(fsmState)) {
      currentStepId = step.id;
    }
  });

  return (
    <div className="mx-auto w-full max-w-[1600px] px-1 pb-2 pt-4 sm:px-3 md:px-6 lg:px-8">
      <div className="no-scrollbar flex items-center overflow-x-auto px-1 pb-1">
        {steps.map((step, index) => {
          const isCompleted = step.id < currentStepId;
          const isCurrent = step.id === currentStepId;

          return (
            <div key={step.id} className="flex shrink-0 items-center">
              <div
                className={`flex h-8 items-center justify-center rounded-full px-3 text-[10px] font-bold uppercase tracking-wide whitespace-nowrap transition-colors sm:px-4 sm:text-xs sm:tracking-wider ${
                  isCompleted
                    ? 'bg-brand text-brand-foreground'
                    : isCurrent
                      ? 'bg-brand/20 text-brand ring-1 ring-brand/50'
                      : 'bg-muted/50 text-muted-foreground'
                }`}
              >
                {isCompleted ? <Check className="mr-1.5 h-4 w-4" /> : <span className="mr-1.5 opacity-50">{step.id}.</span>}
                {step.label}
              </div>
              {index < steps.length - 1 && (
                <div className="px-1.5 text-muted-foreground/30 sm:px-2.5">
                  <ChevronRight className="h-4 w-4" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
