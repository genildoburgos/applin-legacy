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
    'RESUME_PREVIEW',
    'FINAL_GEN',
    'PAYWALL',
    'ERROR',
  ].includes(fsmState);

  if (!isFlowState) return null;

  const steps = [
    { id: 1, label: 'Vaga e Base', states: ['NEW_GENERATION', 'BOOTSTRAPPING', 'PAYWALL', 'ERROR'] },
    { id: 2, label: 'Processando', states: ['ANALYZING', 'GENERATING', 'RENDERING'] },
    { id: 3, label: 'Revisao', states: ['REVIEW_MODE', 'RESUME_PREVIEW'] },
    { id: 4, label: 'Exportacao', states: ['FINAL_GEN'] },
  ];

  let currentStepId = 1;
  steps.forEach((step) => {
    if (step.states.includes(fsmState)) {
      currentStepId = step.id;
    }
  });

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 pt-6 md:px-6 lg:px-8 pb-2">
      <div className="flex items-center space-x-2 md:space-x-4 overflow-x-auto no-scrollbar">
        {steps.map((step, index) => {
          const isCompleted = step.id < currentStepId;
          const isCurrent = step.id === currentStepId;

          return (
            <div key={step.id} className="flex items-center">
              <div
                className={`flex items-center justify-center h-8 px-4 rounded-full text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap ${
                  isCompleted
                    ? 'bg-brand text-brand-foreground'
                    : isCurrent
                      ? 'bg-brand/20 text-brand ring-1 ring-brand/50'
                      : 'bg-muted/50 text-muted-foreground'
                }`}
              >
                {isCompleted ? (
                  <Check className="h-4 w-4 mr-2" />
                ) : (
                  <span className="mr-2 opacity-50">{step.id}.</span>
                )}
                {step.label}
              </div>
              {index < steps.length - 1 && (
                <div className="flex items-center px-2 md:px-4 text-muted-foreground/30">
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
