'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import { CANVAS3_STEPS_ORDER, PROGRESS_BAR_STEPS, STEPS_ORDER, type Canvas3Step, type CanvasStep } from '@/features/canvas/domain';

type AnalyticsParams = Record<string, unknown>;
type AnalyticsHandler = { bivarianceHack(step: WizardStep | 'result'): AnalyticsParams }['bivarianceHack'];
const LEGACY_ANALYSIS_STEPS = ['analysis_processing', 'analysis_report', 'data_review'] as const;

type WizardStep = CanvasStep | Canvas3Step;

interface UseCanvasWizardParams {
  mounted: boolean;
  getAnalyticsParams: AnalyticsHandler;
  initialStep?: WizardStep;
}

interface UseCanvasWizardResult {
  step: WizardStep;
  setStep: (step: WizardStep) => void;
  goNext: () => void;
  goBack: () => void;
  goToPlans: () => void;
  isProgressBarVisible: boolean;
  progressBarStep: number;
}

function isCanvas3Flow(step: WizardStep): step is Canvas3Step {
  return (CANVAS3_STEPS_ORDER as string[]).includes(step) || (LEGACY_ANALYSIS_STEPS as readonly string[]).includes(step) || step === 'welcome' || step === 'submitted';
}

export function useCanvasWizard({
  mounted,
  getAnalyticsParams,
  initialStep = 'email',
}: UseCanvasWizardParams): UseCanvasWizardResult {
  // `job`, `resume`, `profession`, `situation` and `experience` existed in the
  // legacy wizard too. The /canvas entry point starts at `email`, so standalone
  // legacy consumers can keep their original order.
  const canvas3 = initialStep === 'welcome' || ['email', 'submitted', 'analysis_processing', 'analysis_report', 'data_review', 'plans', 'checkout_tracking'].includes(initialStep);
  const [step, setStep] = useState<WizardStep>(initialStep);
  const lastStepViewedRef = useRef<WizardStep | null>(null);

  useEffect(() => {
    if (mounted && lastStepViewedRef.current !== step) {
      trackEvent('canvas_step_viewed', getAnalyticsParams(step));
      lastStepViewedRef.current = step;
    }
  }, [step, mounted, getAnalyticsParams]);

  const setWizardStep = useCallback((nextStep: WizardStep) => {
    if (isCanvas3Flow(nextStep)) setStep(nextStep as CanvasStep);
    else setStep(nextStep);
  }, []);

  const goNext = useCallback(() => {
    setStep((currentStep) => {
      if (!canvas3) {
      const currentIndex = STEPS_ORDER.indexOf(currentStep as CanvasStep);
        return currentIndex < STEPS_ORDER.length - 1 ? STEPS_ORDER[currentIndex + 1] : currentStep;
      }
      if (currentStep === 'submitted' || (LEGACY_ANALYSIS_STEPS as readonly string[]).includes(currentStep)) return 'plans' as CanvasStep;
      const currentIndex = CANVAS3_STEPS_ORDER.indexOf(currentStep as unknown as Canvas3Step);
      return currentIndex < CANVAS3_STEPS_ORDER.length - 1 ? CANVAS3_STEPS_ORDER[currentIndex + 1] as CanvasStep : currentStep;
    });
  }, [canvas3]);

  const goBack = useCallback(() => {
    if (!canvas3) {
      const currentIndex = STEPS_ORDER.indexOf(step as CanvasStep);
      if (currentIndex > 0) {
        trackEvent('canvas_step_back_clicked', getAnalyticsParams(step));
        setStep(STEPS_ORDER[currentIndex - 1]);
      }
      return;
    }
    let previousStep: Canvas3Step | null = null;
    if (step === 'analysis_processing' || step === 'analysis_report' || step === 'data_review' || step === 'submitted') previousStep = 'resume';
    else if (step === 'plans') previousStep = 'resume';
    else if (step === 'checkout_tracking') previousStep = 'plans';
    else {
      const currentIndex = CANVAS3_STEPS_ORDER.indexOf(step as Canvas3Step);
      if (currentIndex > 0) previousStep = CANVAS3_STEPS_ORDER[currentIndex - 1];
    }
    if (previousStep) {
      trackEvent('canvas_step_back_clicked', getAnalyticsParams(step));
      setStep(previousStep as CanvasStep);
    }
  }, [canvas3, getAnalyticsParams, step]);

  const goToPlans = useCallback(() => setStep('plans'), []);

  const isProgressBarVisible = useMemo(() => canvas3 && PROGRESS_BAR_STEPS.includes(step as unknown as Canvas3Step), [canvas3, step]);
  const progressBarStep = isProgressBarVisible ? PROGRESS_BAR_STEPS.indexOf(step as unknown as Canvas3Step) + 1 : 0;

  return {
    step,
    setStep: setWizardStep,
    goNext,
    goBack,
    goToPlans,
    isProgressBarVisible,
    progressBarStep,
  };
}

export type { UseCanvasWizardResult, WizardStep };
