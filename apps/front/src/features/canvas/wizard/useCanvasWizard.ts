'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import { STEPS_ORDER, type CanvasStep } from '@/features/canvas/domain';

type AnalyticsParams = Record<string, unknown>;

interface UseCanvasWizardParams {
  mounted: boolean;
  getAnalyticsParams: (step: CanvasStep | 'result') => AnalyticsParams;
  initialStep?: CanvasStep;
}

interface UseCanvasWizardResult {
  step: CanvasStep;
  setStep: (step: CanvasStep) => void;
  goNext: () => void;
  goBack: () => void;
}

export function useCanvasWizard({
  mounted,
  getAnalyticsParams,
  initialStep = 'resume_status',
}: UseCanvasWizardParams): UseCanvasWizardResult {
  const [step, setStep] = useState<CanvasStep>(initialStep);
  const lastStepViewedRef = useRef<CanvasStep | null>(null);

  useEffect(() => {
    if (mounted && lastStepViewedRef.current !== step) {
      trackEvent('canvas_step_viewed', getAnalyticsParams(step));
      lastStepViewedRef.current = step;
    }
  }, [step, mounted, getAnalyticsParams]);

  const goNext = useCallback(() => {
    setStep((currentStep) => {
      const currentIndex = STEPS_ORDER.indexOf(currentStep);
      return currentIndex < STEPS_ORDER.length - 1
        ? STEPS_ORDER[currentIndex + 1]
        : currentStep;
    });
  }, []);

  const goBack = useCallback(() => {
    const currentIndex = STEPS_ORDER.indexOf(step);
    if (currentIndex > 0) {
      trackEvent('canvas_step_back_clicked', getAnalyticsParams(step));
      setStep(STEPS_ORDER[currentIndex - 1]);
    }
  }, [getAnalyticsParams, step]);

  return {
    step,
    setStep,
    goNext,
    goBack,
  };
}
