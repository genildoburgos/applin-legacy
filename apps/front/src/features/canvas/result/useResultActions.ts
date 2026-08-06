import { useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { trackEvent } from '@/lib/analytics';
import type { CanvasPersistedState, ResultError } from '@/features/canvas/domain';
import {
  clearCanvasResultSession,
  updateCanvasResultState,
} from '@/features/canvas/session';

interface ResultAnalyticsParams extends Record<string, string | number | boolean | null | undefined> {
  step: 'result';
  locale: string;
  persona?: string;
  device_type: string;
}

interface UseResultActionsOptions {
  resumeId: string | null;
  publicEditToken: string | null;
  selectedTemplate: string;
  previewData: Record<string, unknown> | null;
  isCheckoutProcessing: boolean;
  isUnlocking: boolean;
  getResultAnalyticsParams: () => ResultAnalyticsParams;
  startCheckout: () => Promise<void>;
  focusUnlockCTA: () => void;
  setMobileDetailsRevealed: (revealed: boolean) => void;
  revealPreviewSection: () => void;
  setSelectedTemplate: (template: string) => void;
  setPreviewData: (data: Record<string, unknown>) => void;
  setTargetLanguage: (language: 'pt' | 'en' | 'es') => void;
  setStatusError: (error: ResultError) => void;
  onStartOver?: () => void;
}

export function useResultActions(options: UseResultActionsOptions) {
  const router = useRouter();
  const previewClickInProgressRef = useRef(false);

  const handleSessionExpired = useCallback(() => {
    clearCanvasResultSession();
    options.setStatusError({
      type: 'session_expired',
      message: 'canvas.sessionExpiredDesc',
    });
  }, [options]);

  const withTemplateKey = useCallback((data: Record<string, unknown>) => ({
    ...data,
    template_key:
      typeof data.template_key === 'string' && data.template_key.trim().length > 0
        ? data.template_key
        : options.selectedTemplate,
  }), [options.selectedTemplate]);

  const startOver = useCallback(() => {
    clearCanvasResultSession();
    options.onStartOver?.();
    router.push('/canvas');
  }, [options, router]);

  const viewPreview = useCallback((trackResultEvent = false) => {
    if (previewClickInProgressRef.current) return;

    previewClickInProgressRef.current = true;
    options.setMobileDetailsRevealed(true);
    if (trackResultEvent) {
      trackEvent('result_preview_clicked', options.getResultAnalyticsParams());
    }
    trackEvent('cv_preview_clicked', {
      resumeId: options.resumeId,
      origin: 'result_mobile',
    });

    options.revealPreviewSection();

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.getElementById('preview-section')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
        window.setTimeout(() => {
          previewClickInProgressRef.current = false;
        }, 800);
      });
    });
  }, [options]);

  const viewAnalysis = useCallback(() => {
    options.setMobileDetailsRevealed(true);
    trackEvent('result_analysis_clicked', options.getResultAnalyticsParams());

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.getElementById('improvements-section')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      });
    });
  }, [options]);

  const startSecondaryCheckout = useCallback(async () => {
    trackEvent('result_secondary_checkout_clicked', options.getResultAnalyticsParams());
    await options.startCheckout();
  }, [options]);

  const changeTemplate = useCallback(async (template: string) => {
    options.setSelectedTemplate(template);
    updateCanvasResultState((currentState: CanvasPersistedState) => ({
      ...currentState,
      selectedTemplate: template,
      previewData: options.previewData
        ? { ...options.previewData, template_key: template }
        : currentState.previewData,
    }));

    if (!options.previewData) return;

    const updatedData = { ...options.previewData, template_key: template };
    options.setPreviewData(updatedData);

    if (!options.resumeId || !options.publicEditToken) return;

    try {
      await api.patch(
        `/resumes/public/${options.resumeId}`,
        { data: updatedData },
        { headers: { 'x-resume-edit-token': options.publicEditToken } },
      );
    } catch (err) {
      console.error('Failed to save selected template publicly:', err);
      const errorObj = err as { response?: { status?: number } };
      if (errorObj.response?.status === 401 || errorObj.response?.status === 403) {
        handleSessionExpired();
      }
    }
  }, [handleSessionExpired, options]);

  const saveResumeData = useCallback(async (updatedData: Record<string, unknown>) => {
    const normalizedData = withTemplateKey(updatedData);
    options.setPreviewData(normalizedData);
    if (!options.resumeId || !options.publicEditToken) return;

    try {
      await api.patch(
        `/resumes/public/${options.resumeId}`,
        { data: normalizedData },
        { headers: { 'x-resume-edit-token': options.publicEditToken } },
      );
      updateCanvasResultState((currentState) => ({
        ...currentState,
        previewData: normalizedData,
      }));
    } catch (err) {
      console.error('Failed to save edited resume publicly:', err);
      const errorObj = err as { response?: { status?: number } };
      if (errorObj.response?.status === 401 || errorObj.response?.status === 403) {
        handleSessionExpired();
      } else {
        throw err;
      }
    }
  }, [handleSessionExpired, options, withTemplateKey]);

  const changeLanguage = useCallback(async (language: 'pt' | 'en' | 'es') => {
    options.setTargetLanguage(language);
    if (!options.resumeId || !options.publicEditToken) return;

    try {
      await api.patch(
        `/resumes/public/${options.resumeId}`,
        { targetLanguage: language },
        { headers: { 'x-resume-edit-token': options.publicEditToken } },
      );
      updateCanvasResultState((currentState) => ({
        ...currentState,
        targetLanguage: language,
      }));
    } catch (err) {
      console.error('Failed to update target language publicly:', err);
    }
  }, [options]);

  return {
    startOver,
    viewPreview,
    viewAnalysis,
    startSecondaryCheckout,
    focusUnlockCTA: options.focusUnlockCTA,
    changeTemplate,
    saveResumeData,
    changeLanguage,
    withTemplateKey,
  };
}
