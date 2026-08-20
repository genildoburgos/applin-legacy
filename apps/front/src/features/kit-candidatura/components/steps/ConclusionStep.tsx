'use client';

import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import GeneratingSteps from '@/components/canvas/GeneratingSteps';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { trackEvent } from '@/lib/analytics';
import { useKitCandidaturaStore } from '../../store/useKitCandidaturaStore';
import { POLLING_INTERVAL_MS, POLLING_MAX_ATTEMPTS } from '../../lib/constants';

type PollStatus = 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

/**
 * Standalone polling function that reads state from the Zustand store directly.
 * This avoids React hooks dependency issues while maintaining correct behavior.
 */
async function pollRecovery(
  abortSignal: AbortSignal,
  pollCount: { current: number },
  active: { current: boolean },
): Promise<void> {
  if (!active.current) return;

  const { draft, setGenerationStatus, setError, clearDraft } = useKitCandidaturaStore.getState();
  const { draftId, publicEditToken } = draft;
  if (!draftId || !publicEditToken) return;

  pollCount.current++;

  if (pollCount.current > POLLING_MAX_ATTEMPTS) {
    active.current = false;
    setGenerationStatus('timeout');
    return;
  }

  try {
    const { data } = await api.get<{ generationStatus: PollStatus; resumeId?: string }>(
      `/resumes/public/${draftId}/recovery`,
      {
        headers: { 'x-resume-edit-token': publicEditToken },
        signal: abortSignal,
      },
    );

    if (!active.current) return;

    const status = data.generationStatus;

    if (status === 'COMPLETED') {
      active.current = false;
      setGenerationStatus('completed');
      try {
        trackEvent('kit_candidatura_completed', { draftId, resumeId: data.resumeId ?? draftId });
      } catch { /* silent */ }
      clearDraft();
      return;
    }

    if (status === 'FAILED') {
      active.current = false;
      setGenerationStatus('failed');
      setError('A geração falhou. Tente novamente.');
      return;
    }

    setGenerationStatus(status === 'PROCESSING' ? 'processing' : 'queued');
    await new Promise((r) => setTimeout(r, POLLING_INTERVAL_MS));
    return pollRecovery(abortSignal, pollCount, active);
  } catch (err) {
    if ((err as Error).name === 'AbortError') return;
    // Tolerate transient failures — keep polling
    await new Promise((r) => setTimeout(r, POLLING_INTERVAL_MS));
    return pollRecovery(abortSignal, pollCount, active);
  }
}

async function startFinalization(
  abortSignal: AbortSignal,
  pollCount: { current: number },
  active: { current: boolean },
): Promise<void> {
  const { draft, setGenerationStatus, setError } = useKitCandidaturaStore.getState();
  const { draftId, publicEditToken, finalizeIdempotencyKey } = draft;

  if (!draftId || !publicEditToken) {
    setError('Dados incompletos para finalização.');
    setGenerationStatus('failed');
    return;
  }

  setGenerationStatus('queued');
  setError(null);

  try {
    await api.post(
      `/resumes/public/${draftId}/finalize`,
      {
        idempotencyKey: finalizeIdempotencyKey,
        intent: 'APPLICATION_KIT',
      },
      { headers: { 'x-resume-edit-token': publicEditToken }, signal: abortSignal },
    );

    active.current = true;
    pollCount.current = 0;
    await pollRecovery(abortSignal, pollCount, active);
  } catch (err) {
    if ((err as Error).name === 'AbortError') return;
    setError('Falha ao iniciar geração. Tente novamente.');
    setGenerationStatus('failed');
  }
}

export function ConclusionStep() {
  const draft = useKitCandidaturaStore((s) => s.draft);
  const generationStatus = useKitCandidaturaStore((s) => s.generationStatus);
  const error = useKitCandidaturaStore((s) => s.error);
  const setError = useKitCandidaturaStore((s) => s.setError);

  const abortRef = useRef<AbortController | null>(null);
  const pollCountRef = useRef({ current: 0 });
  const activeRef = useRef({ current: false });
  const hasStartedRef = useRef(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    const controller = new AbortController();
    abortRef.current = controller;
    const active = activeRef.current;
    startFinalization(controller.signal, pollCountRef.current, active);

    return () => {
      active.current = false;
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const isGenerating = generationStatus === 'queued' || generationStatus === 'processing' || generationStatus === 'idle';
    if (!isGenerating) return;
    const resetTimeout = window.setTimeout(() => setElapsedSeconds(0), 0);
    const interval = window.setInterval(() => setElapsedSeconds((seconds) => seconds + 1), 1000);
    return () => {
      window.clearTimeout(resetTimeout);
      window.clearInterval(interval);
    };
  }, [generationStatus]);

  const handleRetry = () => {
    setError(null);
    setElapsedSeconds(0);
    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;
    startFinalization(controller.signal, pollCountRef.current, activeRef.current);
  };

  const isGenerating = generationStatus === 'queued' || generationStatus === 'processing' || generationStatus === 'idle';

  return (
    <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
      {isGenerating && (
        <GeneratingSteps elapsedSeconds={elapsedSeconds} />
      )}

      {generationStatus === 'completed' && (
        <>
          <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', duration: 0.5 }}>
            <CheckCircle2 className="h-12 w-12 text-success" />
          </motion.div>
          <h3 className="mt-4 text-lg font-semibold text-foreground">
            Kit gerado com sucesso!
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Os links para download do seu Kit Candidatura serão enviados para{' '}
            <strong className="text-foreground">{draft.email}</strong>.
          </p>
        </>
      )}

      {generationStatus === 'failed' && (
        <>
          <AlertCircle className="h-12 w-12 text-destructive" />
          <h3 className="mt-4 text-lg font-semibold text-foreground">
            Erro na geração
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {error ?? 'Ocorreu um erro ao gerar seu Kit. Tente novamente.'}
          </p>
          <Button
            onClick={handleRetry}
            className="mt-4 bg-brand text-brand-foreground hover:bg-brand/90"
          >
            Tentar novamente
          </Button>
        </>
      )}

      {generationStatus === 'timeout' && (
        <>
          <Clock className="h-12 w-12 text-warning" />
          <h3 className="mt-4 text-lg font-semibold text-foreground">
            Processamento em andamento
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Seu Kit ainda está sendo gerado. Os links de download serão enviados para{' '}
            <strong className="text-foreground">{draft.email}</strong> assim que estiver pronto.
          </p>
        </>
      )}
    </div>
  );
}
