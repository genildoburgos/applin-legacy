'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Loader2, AlertCircle, Clock, Sparkles, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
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
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  const GENERATION_STEPS = [
    'Analisando seu currículo...',
    'Otimizando para ATS...',
    'Gerando carta de apresentação...',
    'Preparando materiais...',
    'Finalizando seu Kit...',
  ];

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

  // Animate generation steps
  useEffect(() => {
    if (generationStatus !== 'queued' && generationStatus !== 'processing' && generationStatus !== 'idle') return;
    if (currentStep >= GENERATION_STEPS.length - 1) return;

    const timer = setTimeout(() => {
      setCurrentStep((prev) => prev + 1);
    }, 5000);
    return () => clearTimeout(timer);
  }, [currentStep, generationStatus, GENERATION_STEPS.length]);

  // Animate progress bar
  useEffect(() => {
    if (generationStatus !== 'queued' && generationStatus !== 'processing' && generationStatus !== 'idle') return;

    const targets = [15, 35, 55, 75, 92];
    const target = targets[currentStep] ?? 92;
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= target) {
          clearInterval(interval);
          return prev;
        }
        const remaining = target - prev;
        const step = Math.max(0.2, remaining * 0.04);
        return Math.min(prev + step, target);
      });
    }, 100);
    return () => clearInterval(interval);
  }, [currentStep, generationStatus]);

  const handleRetry = () => {
    setError(null);
    setCurrentStep(0);
    setProgress(0);
    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;
    startFinalization(controller.signal, pollCountRef.current, activeRef.current);
  };

  const isGenerating = generationStatus === 'queued' || generationStatus === 'processing' || generationStatus === 'idle';

  return (
    <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
      {isGenerating && (
        <div className="flex w-full max-w-sm flex-col items-center gap-6">
          {/* Animated spinner */}
          <div className="relative flex h-20 w-20 items-center justify-center">
            <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-t-brand border-r-brand/40" style={{ animationDuration: '1.4s' }} />
            <div className="absolute inset-2 rounded-full border-[2px] border-transparent border-b-brand/60" style={{ animation: 'spin 2.2s linear infinite reverse' }} />
            <div className="flex h-10 w-10 animate-pulse items-center justify-center rounded-full border border-brand/30 bg-brand/10">
              <Sparkles size={16} className="shrink-0 text-brand" />
            </div>
          </div>

          {/* Current step label */}
          <div className="space-y-1">
            <p className="text-lg font-extrabold text-foreground">
              {GENERATION_STEPS[currentStep]}
            </p>
            <p className="text-xs text-muted-foreground">
              Isso pode levar alguns segundos.
            </p>
          </div>

          {/* Progress bar */}
          <div className="w-full space-y-1.5">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange-500 via-brand to-yellow-400 transition-all duration-600 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
              <span>Etapa {currentStep + 1} de {GENERATION_STEPS.length}</span>
              <span>{Math.round(progress)}%</span>
            </div>
          </div>

          {/* Step checklist */}
          <div className="flex w-full flex-col gap-2">
            {GENERATION_STEPS.map((step, index) => {
              const isDone = index < currentStep;
              const isActive = index === currentStep;
              return (
                <div key={index} className="flex items-center gap-3">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center">
                    {isDone ? (
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-brand/20">
                        <Check size={12} className="text-brand" />
                      </div>
                    ) : isActive ? (
                      <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-brand" />
                    ) : (
                      <div className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                    )}
                  </div>
                  <span className={cn(
                    'text-sm transition-colors',
                    isDone ? 'font-medium text-brand line-through decoration-brand/40'
                      : isActive ? 'font-semibold text-slate-900'
                      : 'text-slate-400',
                  )}>
                    {step}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Tips card */}
          <div className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-left">
            <div className="flex items-start gap-3 pb-3">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <p className="text-xs font-medium leading-relaxed text-slate-600">
                Isso pode levar até 1 minuto. Não feche esta página.
              </p>
            </div>
            <div className="flex items-start gap-3 border-t border-slate-200 py-3">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <p className="text-xs font-medium leading-relaxed text-slate-600">
                Você receberá o kit completo no e-mail informado.
              </p>
            </div>
            <div className="flex items-start gap-3 border-t border-slate-200 pt-3">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <p className="text-xs font-medium leading-relaxed text-slate-600">
                Quanto mais completo seu currículo, melhor será a análise e os materiais gerados.
              </p>
            </div>
          </div>
        </div>
      )}

      {generationStatus === 'completed' && (
        <>
          <CheckCircle2 className="h-12 w-12 text-success" />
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
