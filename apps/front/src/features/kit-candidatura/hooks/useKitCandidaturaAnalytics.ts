import { useCallback, useRef } from 'react';
import { trackEvent } from '@/lib/analytics';
import type { KitCandidaturaStep } from '../domain';

export function useKitCandidaturaAnalytics() {
  const lastViewedStepRef = useRef<KitCandidaturaStep | null>(null);

  const trackStepViewed = useCallback((step: KitCandidaturaStep, sessionId: string) => {
    if (lastViewedStepRef.current === step) return;
    lastViewedStepRef.current = step;

    try {
      trackEvent('kit_candidatura_step_viewed', {
        step,
        sessionId,
        pagePath: typeof window !== 'undefined' ? window.location.pathname : '/kitCandidatura',
      });
    } catch {
      // Silent failure — Req 17.5
    }
  }, []);

  const trackStepBackClicked = useCallback((step: KitCandidaturaStep) => {
    try {
      trackEvent('kit_candidatura_step_back_clicked', { step });
    } catch {
      // Silent failure
    }
  }, []);

  const trackDraftCreated = useCallback((draftId: string, resumeId: string) => {
    try {
      trackEvent('kit_candidatura_draft_created', { draftId, resumeId });
    } catch {
      // Silent failure
    }
  }, []);

  const trackCompleted = useCallback((draftId: string, resumeId: string) => {
    try {
      trackEvent('kit_candidatura_completed', { draftId, resumeId });
    } catch {
      // Silent failure
    }
  }, []);

  const resetStepTracking = useCallback(() => {
    lastViewedStepRef.current = null;
  }, []);

  return {
    trackStepViewed,
    trackStepBackClicked,
    trackDraftCreated,
    trackCompleted,
    resetStepTracking,
  };
}
