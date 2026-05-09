import { useRef } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useAuthStore } from '@/store/authStore';
import { resumesService } from '@/services/resumes.service';
import { trackEvent } from '@/lib/analytics';
import { mapApiErrorToUi } from '@/lib/apiError';
import {
  MAX_JOB_DESCRIPTION_LENGTH,
  normalizeJobDescription,
} from '@/lib/jobDescription';

export function useResumeGeneration() {
  const router = useRouter();
  const generationAbortRef = useRef<AbortController | null>(null);
  
  const fsmState = useCurriculosFlowStore((s) => s.fsmState);
  const setFsmState = useCurriculosFlowStore((s) => s.setFsmState);
  const setError = useCurriculosFlowStore((s) => s.setError);
  const jobDescription = useCurriculosFlowStore((s) => s.jobDescription);
  const file = useCurriculosFlowStore((s) => s.file);
  const rawText = useCurriculosFlowStore((s) => s.rawText);
  const candidateId = useCurriculosFlowStore((s) => s.candidateId);
  const resumeId = useCurriculosFlowStore((s) => s.resumeId);
  const targetLanguage = useCurriculosFlowStore((s) => s.targetLanguage);
  const setGenerationResult = useCurriculosFlowStore((s) => s.setGenerationResult);
  const setDraftFields = useCurriculosFlowStore((s) => s.setDraftFields);
  const persistDraft = useCurriculosFlowStore((s) => s.persistDraft);
  const setShouldResumeAfterAuth = useCurriculosFlowStore((s) => s.setShouldResumeAfterAuth);

  const fetchCredits = useAuthStore((s) => s.fetchCredits);

  const isRequestCanceled = (error: unknown): boolean => {
    if (!error || typeof error !== 'object') return false;
    const maybe = error as { name?: string; code?: string };
    return maybe.name === 'CanceledError' || maybe.code === 'ERR_CANCELED';
  };

  const isPaymentRequiredError = (error: unknown): boolean => {
    if (!axios.isAxiosError(error)) return false;
    const status = error.response?.status;
    const data = (error.response?.data ?? {}) as { errorCode?: string };
    return status === 402 || data.errorCode === 'PAYMENT_REQUIRED';
  };

  const cancelGeneration = () => {
    generationAbortRef.current?.abort();
    generationAbortRef.current = null;
    setError(null);
    setFsmState('NEW_GENERATION');
  };

  const runGeneration = async (
    onPaywall?: () => void,
    onError?: (action: string) => void,
    onSuccess?: (payload: {
      candidateId: string;
      resumeId: string;
      previewData: Record<string, unknown>;
    }) => void
  ) => {
    if (fsmState === 'GENERATING' || fsmState === 'ANALYZING') return;
    generationAbortRef.current?.abort();
    const controller = new AbortController();
    generationAbortRef.current = controller;

    try {
      setFsmState('GENERATING');
      
      await fetchCredits();
      const authState = useAuthStore.getState();
      if (authState.credits <= 0) {
        if (onPaywall) onPaywall();
        else router.push('/app/account');
        return;
      }

      let currentResumeId = resumeId;
      let currentCandidateId = candidateId;

      const trimmedJob = jobDescription.trim();
      if (!trimmedJob) {
        setError('A descrição da vaga é obrigatória para a geração.');
        return;
      }

      const normalizedJobDescription = normalizeJobDescription(trimmedJob);
      if (normalizedJobDescription !== trimmedJob) {
        trackEvent('job_description_normalizada', {
          beforeLength: trimmedJob.length,
          afterLength: normalizedJobDescription.length,
        });
      }

      const safeJobDescription = normalizedJobDescription.slice(0, MAX_JOB_DESCRIPTION_LENGTH);
      if (safeJobDescription.length !== normalizedJobDescription.length) {
        trackEvent('job_description_excedeu_limite', {
          attemptedLength: normalizedJobDescription.length,
          limit: MAX_JOB_DESCRIPTION_LENGTH,
          stage: 'before_submit',
        });
      }

      if (file || rawText.trim()) {
        const generated = await resumesService.generateResumeFromFile({
          file: file ?? undefined,
          rawText: rawText.trim() || undefined,
          jobDescription: safeJobDescription,
          targetLanguage: targetLanguage,
        }, { signal: controller.signal });
        currentCandidateId = generated.candidateId;
        currentResumeId = generated.resumeId;
      } else if (candidateId) {
        const generated = await resumesService.generateResume({
          candidateId: candidateId,
          jobDescription: safeJobDescription,
          targetLanguage: targetLanguage,
        }, { signal: controller.signal });
        currentCandidateId = generated.candidateId;
        currentResumeId = generated.id;
      }

      if (!currentResumeId || !currentCandidateId) {
        throw new Error('Não foi possível gerar o rascunho de currículo.');
      }

      const resume = await resumesService.getById(currentResumeId);
      void fetchCredits();

      setGenerationResult({
        candidateId: currentCandidateId,
        resumeId: currentResumeId,
        previewData: (resume.data ?? resume.resumeData ?? {}) as Record<string, unknown>,
      });

      setDraftFields({ inlineEdits: {} });
      setShouldResumeAfterAuth(false, null);
      persistDraft();

      if (onSuccess) {
        onSuccess({
          candidateId: currentCandidateId,
          resumeId: currentResumeId,
          previewData: (resume.data ?? resume.resumeData ?? {}) as Record<string, unknown>,
        });
        return;
      }

      router.replace(`/app/resumes/${currentResumeId}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error: unknown) {
      if (isRequestCanceled(error)) return;
      if (isPaymentRequiredError(error)) {
        if (onPaywall) onPaywall();
        else router.push('/app/account?tab=billing&confirmPlans=1&plansSource=generation_payment_required');
        return;
      }
      console.error('[GenerationFlow] Error:', error);
      const uiError = mapApiErrorToUi(error, 'generation');
      setError(uiError.message);
      if (onError) onError(uiError.retryAction);
    } finally {
      if (generationAbortRef.current === controller) {
        generationAbortRef.current = null;
      }
    }
  };

  return {
    runGeneration,
    cancelGeneration,
  };
}
