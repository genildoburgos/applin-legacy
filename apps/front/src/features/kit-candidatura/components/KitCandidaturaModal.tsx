'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useKitCandidaturaStore } from '../store/useKitCandidaturaStore';
import { useKitCandidaturaAnalytics } from '../hooks/useKitCandidaturaAnalytics';
import { KIT_CANDIDATURA_STEPS } from '../domain';
import { KitCandidaturaStepProgress } from './KitCandidaturaStepProgress';
import { CloseConfirmation } from './shared/CloseConfirmation';
import { EmailStep } from './steps/EmailStep';
import { SituationStep } from './steps/SituationStep';
import { ExperienceStep } from './steps/ExperienceStep';
import { JobStep } from './steps/JobStep';
import { ResumeStep } from './steps/ResumeStep';
import { PlansStep } from './steps/PlansStep';
import { ConclusionStep } from './steps/ConclusionStep';

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia(query);
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, [query]);

  return matches;
}

export function KitCandidaturaModal() {
  const isModalOpen = useKitCandidaturaStore((s) => s.isModalOpen);
  const draft = useKitCandidaturaStore((s) => s.draft);
  const closeModal = useKitCandidaturaStore((s) => s.closeModal);
  const persistDraft = useKitCandidaturaStore((s) => s.persistDraft);

  const { trackStepViewed } = useKitCandidaturaAnalytics();
  const isDesktop = useMediaQuery('(min-width: 640px)');
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);

  const currentStepMeta = useMemo(
    () => KIT_CANDIDATURA_STEPS.find((s) => s.step === draft.currentStep),
    [draft.currentStep],
  );

  const hasMeaningfulData = useCallback((): boolean => {
    const state = useKitCandidaturaStore.getState().draft;
    return (
      state.situation !== null ||
      state.experienceType !== null ||
      state.jobDescription.trim().length > 0 ||
      state.resumeRawText.trim().length > 0 ||
      state.resumeFileBase64 !== null
    );
  }, []);

  const handleCloseAttempt = useCallback(() => {
    if (hasMeaningfulData()) {
      setShowCloseConfirm(true);
    } else {
      closeModal();
    }
  }, [hasMeaningfulData, closeModal]);

  // Use a stable ref for the escape handler to avoid re-registering the listener
  const handleCloseAttemptRef = useRef(handleCloseAttempt);
  useEffect(() => {
    handleCloseAttemptRef.current = handleCloseAttempt;
  }, [handleCloseAttempt]);

  // Track step view
  useEffect(() => {
    if (isModalOpen && draft.currentStep) {
      trackStepViewed(draft.currentStep, draft.createIdempotencyKey);
    }
  }, [isModalOpen, draft.currentStep, draft.createIdempotencyKey, trackStepViewed]);

  // Body scroll lock
  useEffect(() => {
    if (!isModalOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isModalOpen]);

  // Escape key handler
  useEffect(() => {
    if (!isModalOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseAttemptRef.current();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isModalOpen]);

  const handleConfirmClose = useCallback(() => {
    persistDraft();
    setShowCloseConfirm(false);
    closeModal();
  }, [persistDraft, closeModal]);

  const handleCancelClose = useCallback(() => {
    setShowCloseConfirm(false);
  }, []);

  if (!isModalOpen) return null;

  const renderStep = () => {
    switch (draft.currentStep) {
      case 'email':
        return <EmailStep />;
      case 'situation':
        return <SituationStep />;
      case 'experience':
        return <ExperienceStep />;
      case 'job':
        return <JobStep />;
      case 'resume':
        return <ResumeStep />;
      case 'plans':
        return <PlansStep />;
      case 'conclusion':
        return <ConclusionStep />;
      default:
        return null;
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-center">
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={handleCloseAttempt}
        />

        {/* Modal content */}
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="kit-candidatura-modal-title"
          className={cn(
            'relative z-10 flex flex-col overflow-hidden border border-slate-200 bg-white shadow-2xl',
            isDesktop
              ? 'max-h-[96vh] w-full max-w-2xl rounded-2xl'
              : 'h-[100dvh] w-full rounded-none',
          )}
        >
          {/* Header */}
          <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-200 bg-white px-5 py-3">
            <div className="min-w-0 flex-1 pr-4">
              <h2
                id="kit-candidatura-modal-title"
                className="text-lg font-bold text-brand"
              >
                {currentStepMeta?.title ?? 'Kit Candidatura'}
              </h2>
              {currentStepMeta?.subtitle && (
                <p className="mt-0.5 text-xs text-slate-500">
                  {currentStepMeta.subtitle}
                </p>
              )}
              <KitCandidaturaStepProgress
                currentStep={draft.currentStep}
                className="mt-2"
              />
            </div>
            <button
              onClick={handleCloseAttempt}
              aria-label="Fechar"
              className="shrink-0 rounded-full p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Scrollable body — steps handle their own scroll internally */}
          <div className="flex min-h-0 flex-1 flex-col animate-in fade-in duration-200" key={draft.currentStep}>
            {renderStep()}
          </div>
        </div>
      </div>

      {/* Close confirmation dialog */}
      <CloseConfirmation
        open={showCloseConfirm}
        onConfirm={handleConfirmClose}
        onCancel={handleCancelClose}
      />
    </>
  );
}
