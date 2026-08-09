import { useCallback, useEffect, useRef, useState } from 'react';
import type { InputPayload, ResultError } from '@/features/canvas/domain';
import {
  classifyResumeGenerationError,
  generatePublicResume,
  type ResumeGenerationFailure,
  type ResumeGenerationSuccess,
} from './resume-generation.service';

export type ResumeGenerationStatus = 'idle' | 'loading' | 'success' | 'error' | 'aborted';

export type ResumeGenerationResult =
  | { ok: true; data: ResumeGenerationSuccess; durationMs: number }
  | { ok: false; aborted: true; durationMs: number }
  | { ok: false; aborted: false; error: ResumeGenerationFailure; durationMs: number };

interface UseResumeGenerationOptions {
  timeoutMs?: number;
}

interface ActiveGeneration {
  controller: AbortController;
  startedAt: number;
  timeoutId: ReturnType<typeof setTimeout>;
  elapsedId: ReturnType<typeof setInterval>;
}

const DEFAULT_GENERATION_TIMEOUT_MS = 120_000;

export function useResumeGeneration(options: UseResumeGenerationOptions = {}) {
  const timeoutMs = options.timeoutMs ?? DEFAULT_GENERATION_TIMEOUT_MS;
  const [status, setStatus] = useState<ResumeGenerationStatus>('idle');
  const [error, setError] = useState<ResultError | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const activeRef = useRef<ActiveGeneration | null>(null);
  const generationIdRef = useRef(0);

  const clearActiveTimers = useCallback((generation: ActiveGeneration | null) => {
    if (!generation) return;
    clearTimeout(generation.timeoutId);
    clearInterval(generation.elapsedId);
  }, []);

  const abort = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current.controller.abort();
    clearActiveTimers(activeRef.current);
    activeRef.current = null;
    setStatus('aborted');
  }, [clearActiveTimers]);

  const generate = useCallback(async (payload: InputPayload): Promise<ResumeGenerationResult> => {
    if (activeRef.current) {
      activeRef.current.controller.abort();
      clearActiveTimers(activeRef.current);
    }

    const controller = new AbortController();
    const startedAt = Date.now();
    const generationId = generationIdRef.current + 1;
    generationIdRef.current = generationId;
    let didTimeout = false;

    const timeoutId = setTimeout(() => {
      didTimeout = true;
      controller.abort();
    }, timeoutMs);

    const elapsedId = setInterval(() => {
      if (generationIdRef.current === generationId) {
        setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
      }
    }, 1000);

    activeRef.current = {
      controller,
      startedAt,
      timeoutId,
      elapsedId,
    };

    setStatus('loading');
    setError(null);
    setElapsedSeconds(0);

    try {
      const data = await generatePublicResume(payload, controller.signal);
      const durationMs = Date.now() - startedAt;

      if (generationIdRef.current !== generationId) {
        return { ok: false, aborted: true, durationMs };
      }

      clearActiveTimers(activeRef.current);
      activeRef.current = null;
      setStatus('success');
      return { ok: true, data, durationMs };
    } catch (err) {
      const durationMs = Date.now() - startedAt;

      if (generationIdRef.current !== generationId) {
        return { ok: false, aborted: true, durationMs };
      }

      clearActiveTimers(activeRef.current);
      activeRef.current = null;

      if (didTimeout) {
        const timeoutError: ResumeGenerationFailure = {
          type: 'timeout',
          message: 'canvas.errorTimeout',
          statusCode: null,
        };
        setStatus('error');
        setError({
          type: timeoutError.type,
          message: timeoutError.message,
        });
        return {
          ok: false,
          aborted: false,
          error: timeoutError,
          durationMs,
        };
      }

      if (controller.signal.aborted) {
        setStatus('aborted');
        return { ok: false, aborted: true, durationMs };
      }

      const generationError = classifyResumeGenerationError(err);
      setStatus('error');
      setError({
        type: generationError.type,
        message: generationError.message,
      });

      return {
        ok: false,
        aborted: false,
        error: generationError,
        durationMs,
      };
    }
  }, [clearActiveTimers, timeoutMs]);

  useEffect(() => {
    return () => {
      if (activeRef.current) {
        activeRef.current.controller.abort();
        clearActiveTimers(activeRef.current);
      }
    };
  }, [clearActiveTimers]);

  return {
    status,
    error,
    elapsedSeconds,
    generate,
    abort,
  };
}
