'use client';

import { cn } from '@/lib/utils';
import { KIT_CANDIDATURA_STEPS } from '../domain';
import type { KitCandidaturaStep } from '../domain';

interface KitCandidaturaStepProgressProps {
  currentStep: KitCandidaturaStep;
  className?: string;
}

export function computeProgressWidth(currentIndex: number, total: number): number {
  return Math.round((currentIndex / total) * 100);
}

export function formatStepLabel(current: number, total: number, label: string): string {
  const truncatedLabel = label.length > 40 ? label.slice(0, 40) : label;
  return `Etapa ${current} de ${total} — ${truncatedLabel}`;
}

export function KitCandidaturaStepProgress({ currentStep, className }: KitCandidaturaStepProgressProps) {
  const stepMeta = KIT_CANDIDATURA_STEPS.find((s) => s.step === currentStep);
  if (!stepMeta) return null;

  const { index, totalSteps, label } = stepMeta;
  const progressWidth = computeProgressWidth(index, totalSteps);
  const stepLabel = formatStepLabel(index, totalSteps, label);

  return (
    <div className={cn('w-full', className)}>
      <p className="text-xs font-semibold text-muted-foreground">
        {stepLabel}
      </p>

      {/* Step labels — visible only on md+ */}
      <ol className="mt-1 hidden flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground md:flex">
        {KIT_CANDIDATURA_STEPS.map((step) => {
          const isCurrent = step.step === currentStep;
          return (
            <li
              key={step.step}
              className={cn(
                'inline-flex items-center',
                isCurrent ? 'font-semibold text-brand' : 'text-muted-foreground',
              )}
            >
              {step.label}
              {step.index < totalSteps && <span className="ml-2 text-border">/</span>}
            </li>
          );
        })}
      </ol>

      {/* Progress bar */}
      <div className="mt-1 h-1.5 rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-gradient-to-r from-orange-500 via-brand to-yellow-400 transition-all duration-300"
          style={{ width: `${progressWidth}%` }}
        />
      </div>
    </div>
  );
}
