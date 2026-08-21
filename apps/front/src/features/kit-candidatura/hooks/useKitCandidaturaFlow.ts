'use client';

import { useCallback, useEffect, useState } from 'react';
import { useKitCandidaturaStore } from '../store/useKitCandidaturaStore';
import { validateEmail } from '../lib/validation';
import { loadDraft } from '../storage/draftStorage';

export function useKitCandidaturaFlow() {
  const isModalOpen = useKitCandidaturaStore((s) => s.isModalOpen);
  const draft = useKitCandidaturaStore((s) => s.draft);
  const isHydrated = useKitCandidaturaStore((s) => s.isHydrated);
  const openModal = useKitCandidaturaStore((s) => s.openModal);
  const hydrateFromStorage = useKitCandidaturaStore((s) => s.hydrateFromStorage);
  const resetFlow = useKitCandidaturaStore((s) => s.resetFlow);
  const setStep = useKitCandidaturaStore((s) => s.setStep);

  // Start with empty string to match server render, then hydrate from storage
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);

  // Derive resume prompt from hydration state
  const existingDraft = isHydrated && !dismissed ? loadDraft() : null;
  const showResumePrompt = Boolean(existingDraft?.draftId);

  // Hydrate from localStorage on mount
  useEffect(() => {
    hydrateFromStorage();
    const savedDraft = loadDraft();
    if (savedDraft?.email) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEmail(savedDraft.email);
    }
  }, [hydrateFromStorage]);

  const handleEmailSubmit = useCallback((submittedEmail: string) => {
    if (!validateEmail(submittedEmail)) {
      setEmailError('Formato de e-mail inválido.');
      return false;
    }
    setEmailError(null);
    openModal(submittedEmail);
    return true;
  }, [openModal]);

  const handleEmailChange = useCallback((value: string) => {
    setEmail(value);
    if (emailError && validateEmail(value)) {
      setEmailError(null);
    }
  }, [emailError]);

  const handleResumeExisting = useCallback(() => {
    setDismissed(true);
    if (draft.email) {
      openModal(draft.email);
      setStep(draft.currentStep);
    }
  }, [draft, openModal, setStep]);

  const handleStartNew = useCallback(() => {
    setDismissed(true);
    resetFlow();
    setEmail('');
  }, [resetFlow]);

  return {
    email,
    emailError,
    isModalOpen,
    isHydrated,
    showResumePrompt,
    setEmail: handleEmailChange,
    handleEmailSubmit,
    handleResumeExisting,
    handleStartNew,
  };
}
