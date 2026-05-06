'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useResumeGeneration } from '@/hooks/useResumeGeneration';
import { NewGenerationState } from '@/components/app/NewGenerationState';
import { GeneratingState } from '@/components/app/GeneratingState';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useAuthStore } from '@/store/authStore';
import { ConfirmGenerationModal, FeatureLockModal, FeatureLockReason } from '@/components/app/Modals';
import { canUsePremiumTemplates } from '@/components/curriculos/PaywallGuard';
import { trackEvent } from '@/lib/analytics';
import { useEffect } from 'react';

export default function NewResumePage() {
  const router = useRouter();
  
  useEffect(() => {
    trackEvent('new_generation_view');
  }, []);

  const { runGeneration, cancelGeneration } = useResumeGeneration();
  const fsmState = useCurriculosFlowStore((s) => s.fsmState);
  const jobDescription = useCurriculosFlowStore((s) => s.jobDescription);
  const targetLanguage = useCurriculosFlowStore((s) => s.targetLanguage);
  const setError = useCurriculosFlowStore((s) => s.setError);

  const credits = useAuthStore((s) => s.credits);
  const isPaidUser = useAuthStore((s) => s.isPaidUser);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [featureLockReason, setFeatureLockReason] = useState<FeatureLockReason | null>(null);

  const handleRequestGeneration = async () => {
    if (!credits || credits <= 0) {
      router.push('/app/account/billing');
      return;
    }

    if (!canUsePremiumTemplates(isPaidUser) && targetLanguage !== 'pt') {
      setFeatureLockReason('language');
      return;
    }

    const trimmedJob = jobDescription.trim();
    if (!trimmedJob) {
      setError('A descrição da vaga é obrigatória para a geração.');
      return;
    }

    setShowConfirmModal(true);
  };

  const handleConfirmGeneration = () => {
    setShowConfirmModal(false);
    void runGeneration(
      (reason) => setFeatureLockReason(reason),
      () => router.push('/app/account/billing')
    );
  };

  if (fsmState === 'GENERATING' || fsmState === 'ANALYZING' || fsmState === 'RENDERING') {
    return <GeneratingState fsmState={fsmState} onCancel={cancelGeneration} />;
  }

  return (
    <>
      <NewGenerationState onGenerate={() => void handleRequestGeneration()} />
      
      <ConfirmGenerationModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleConfirmGeneration}
        isPaidUser={isPaidUser}
      />

      <FeatureLockModal
        reason={featureLockReason}
        onClose={() => setFeatureLockReason(null)}
        onGoToPlans={() => {
          setFeatureLockReason(null);
          router.push('/app/account/billing');
        }}
      />
    </>
  );
}

