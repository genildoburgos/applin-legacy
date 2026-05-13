'use client';

import { useEffect } from 'react';
import { NewResumePageContent } from '@/components/app/NewResumePageContent';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { trackEvent } from '@/lib/analytics';

export default function NewResumePage() {
  const fsmState = useCurriculosFlowStore((s) => s.fsmState);
  const setFsmState = useCurriculosFlowStore((s) => s.setFsmState);

  useEffect(() => {
    trackEvent('novo_curriculo_aberto');
    // Ensure we're in the correct state for new generation
    if (fsmState !== 'GENERATING' && fsmState !== 'ANALYZING' && fsmState !== 'RENDERING') {
      setFsmState('NEW_GENERATION');
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return <NewResumePageContent />;
}
