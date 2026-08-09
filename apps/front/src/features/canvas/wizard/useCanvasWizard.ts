'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import type { CanvasFlowAnalyticsStep, CanvasFlowStep } from './canvas-flow.types';

type AnalyticsParams = Record<string, unknown>;

interface UseCanvasWizardParams {
  mounted: boolean;
  getAnalyticsParams: (step: CanvasFlowAnalyticsStep) => AnalyticsParams;
}

interface UseCanvasWizardResult {
  step: CanvasFlowStep;
  setStep: (step: CanvasFlowStep) => void;
  completeResumeStep: () => void;
  handleBackToResume: () => void;
  scheduleResumeAutoAdvance: (delayMs: number) => void;
  clearResumeAutoAdvance: () => void;
  resetResumeCompletionTracking: () => void;
}

export function useCanvasWizard({
  mounted,
  getAnalyticsParams,
}: UseCanvasWizardParams): UseCanvasWizardResult {
  const [step, setStep] = useState<CanvasFlowStep>('resume');
  const resumeAutoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resumeStepCompletedTrackedRef = useRef(false);
  const lastStepViewedRef = useRef<CanvasFlowStep | null>(null);

  const clearResumeAutoAdvance = useCallback(() => {
    if (resumeAutoAdvanceTimerRef.current !== null) {
      clearTimeout(resumeAutoAdvanceTimerRef.current);
      resumeAutoAdvanceTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (mounted && lastStepViewedRef.current !== step) {
      trackEvent('canvas_step_viewed', getAnalyticsParams(step));
      lastStepViewedRef.current = step;
    }
  }, [step, mounted, getAnalyticsParams]);

  useEffect(() => clearResumeAutoAdvance, [clearResumeAutoAdvance]);

  const completeResumeStep = useCallback(() => {
    if (!resumeStepCompletedTrackedRef.current) {
      trackEvent('canvas_step_completed', getAnalyticsParams('resume'));
      resumeStepCompletedTrackedRef.current = true;
    }
    setStep('job');
  }, [getAnalyticsParams]);

  const handleBackToResume = useCallback(() => {
    clearResumeAutoAdvance();
    trackEvent('canvas_step_back_clicked', getAnalyticsParams('job'));
    setStep('resume');
  }, [clearResumeAutoAdvance, getAnalyticsParams]);

  const scheduleResumeAutoAdvance = useCallback((delayMs: number) => {
    clearResumeAutoAdvance();
    resumeAutoAdvanceTimerRef.current = setTimeout(() => {
      resumeAutoAdvanceTimerRef.current = null;
      completeResumeStep();
    }, delayMs);
  }, [clearResumeAutoAdvance, completeResumeStep]);

  const resetResumeCompletionTracking = useCallback(() => {
    resumeStepCompletedTrackedRef.current = false;
  }, []);

  return {
    step,
    setStep,
    completeResumeStep,
    handleBackToResume,
    scheduleResumeAutoAdvance,
    clearResumeAutoAdvance,
    resetResumeCompletionTracking,
  };
}
