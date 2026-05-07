import { useEffect, useRef, useState, useCallback } from 'react';

type BackoffStrategy = number[];
type StopReason = 'completed' | 'timeout' | 'unauthorized' | 'unmount' | 'disabled';

export interface PollingTraceContext {
  attempt: number;
  delayMs: number;
  maxAttempts?: number;
}

export interface PollingStopContext {
  reason: StopReason;
  attempt: number;
  maxAttempts?: number;
}

export type PollingCallbackResult =
  | void
  | boolean
  | {
      stop?: boolean;
    };

export interface PollingOptions {
  enabled: boolean;
  strategy?: BackoffStrategy | number;
  maxAttempts?: number;
  onStart?: () => void;
  onBackoffApplied?: (context: PollingTraceContext) => void;
  onAttempt?: (context: PollingTraceContext) => void;
  onUpdated?: (context: PollingTraceContext) => void;
  onUnauthorized?: (context: PollingTraceContext) => void;
  onTimeout?: () => void;
  onStop?: (context: PollingStopContext) => void;
}

const DEFAULT_BACKOFF = [0, 5000, 10000, 20000, 30000, 60000];

function shouldStopFromResult(result: PollingCallbackResult): boolean {
  if (typeof result === 'boolean') {
    return result;
  }
  if (typeof result === 'object' && result !== null && 'stop' in result) {
    return Boolean(result.stop);
  }
  return false;
}

function readErrorStatus(error: unknown): number | null {
  if (typeof error !== 'object' || error === null) return null;
  const err = error as {
    status?: unknown;
    response?: { status?: unknown };
    message?: unknown;
  };
  if (typeof err.status === 'number') return err.status;
  if (typeof err.response?.status === 'number') return err.response.status;
  if (typeof err.message === 'string' && err.message.includes('401')) return 401;
  return null;
}

export function usePolling(
  callback: () => PollingCallbackResult | Promise<PollingCallbackResult>,
  options: PollingOptions | number | null
) {
  const opts: PollingOptions =
    typeof options === 'number'
      ? { enabled: true, strategy: options }
      : options === null
        ? { enabled: false }
        : options;

  const {
    enabled,
    strategy = DEFAULT_BACKOFF,
    maxAttempts,
    onStart,
    onBackoffApplied,
    onAttempt,
    onUpdated,
    onUnauthorized,
    onTimeout,
    onStop,
  } = opts;

  const savedCallback = useRef(callback);
  const inFlightRef = useRef(false);
  const attemptsRef = useRef(0);
  const timeoutIdRef = useRef<number | null>(null);
  const sessionIdRef = useRef(0);
  const stopStateRef = useRef<{ sessionId: number; stopped: boolean }>({ sessionId: 0, stopped: false });
  const hasStartedRef = useRef(false);

  const onStartRef = useRef(onStart);
  const onBackoffAppliedRef = useRef(onBackoffApplied);
  const onAttemptRef = useRef(onAttempt);
  const onUpdatedRef = useRef(onUpdated);
  const onUnauthorizedRef = useRef(onUnauthorized);
  const onTimeoutRef = useRef(onTimeout);
  const onStopRef = useRef(onStop);

  const [hasTimeout, setHasTimeout] = useState(false);

  const clearTimer = useCallback(() => {
    if (timeoutIdRef.current !== null) {
      clearTimeout(timeoutIdRef.current);
      timeoutIdRef.current = null;
    }
  }, []);

  const stopPolling = useCallback(
    (reason: StopReason, sessionId: number) => {
      if (stopStateRef.current.sessionId !== sessionId || stopStateRef.current.stopped) {
        return;
      }
      stopStateRef.current.stopped = true;
      clearTimer();
      onStopRef.current?.({
        reason,
        attempt: attemptsRef.current,
        maxAttempts,
      });
    },
    [clearTimer, maxAttempts],
  );

  const scheduleNext = useCallback(
    (sessionId: number) => {
      if (!enabled || sessionIdRef.current !== sessionId || stopStateRef.current.stopped) {
        return;
      }

      if (maxAttempts !== undefined && attemptsRef.current >= maxAttempts) {
        setHasTimeout(true);
        onTimeoutRef.current?.();
        stopPolling('timeout', sessionId);
        return;
      }

      let delayMs = 5000;
      if (typeof strategy === 'number') {
        delayMs = strategy;
      } else if (Array.isArray(strategy)) {
        const idx = Math.min(attemptsRef.current, strategy.length - 1);
        delayMs = strategy[idx];
      }

      const attempt = attemptsRef.current + 1;
      attemptsRef.current = attempt;
      onBackoffAppliedRef.current?.({
        attempt,
        delayMs,
        maxAttempts,
      });

      clearTimer();
      timeoutIdRef.current = window.setTimeout(async () => {
        if (sessionIdRef.current !== sessionId || stopStateRef.current.stopped || inFlightRef.current) {
          return;
        }

        inFlightRef.current = true;
        let shouldScheduleAgain = true;
        try {
          onAttemptRef.current?.({ attempt, delayMs, maxAttempts });
          const result = await Promise.resolve(savedCallback.current());
          onUpdatedRef.current?.({ attempt, delayMs, maxAttempts });
          if (shouldStopFromResult(result)) {
            shouldScheduleAgain = false;
            stopPolling('completed', sessionId);
          }
        } catch (error: unknown) {
          const status = readErrorStatus(error);
          if (status === 401) {
            shouldScheduleAgain = false;
            onUnauthorizedRef.current?.({ attempt, delayMs, maxAttempts });
            stopPolling('unauthorized', sessionId);
          }
        } finally {
          inFlightRef.current = false;
          if (shouldScheduleAgain) {
            scheduleNext(sessionId);
          }
        }
      }, delayMs);
    },
    [clearTimer, enabled, maxAttempts, stopPolling, strategy],
  );

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    onStartRef.current = onStart;
    onBackoffAppliedRef.current = onBackoffApplied;
    onAttemptRef.current = onAttempt;
    onUpdatedRef.current = onUpdated;
    onUnauthorizedRef.current = onUnauthorized;
    onTimeoutRef.current = onTimeout;
    onStopRef.current = onStop;
  }, [onAttempt, onBackoffApplied, onStart, onStop, onTimeout, onUnauthorized, onUpdated]);

  useEffect(() => {
    const sessionId = sessionIdRef.current + 1;
    sessionIdRef.current = sessionId;
    stopStateRef.current = { sessionId, stopped: false };
    attemptsRef.current = 0;
    setHasTimeout(false);
    clearTimer();

    if (!enabled) {
      if (hasStartedRef.current) {
        stopPolling('disabled', sessionId);
        hasStartedRef.current = false;
      }
      return () => undefined;
    }

    hasStartedRef.current = true;
    onStartRef.current?.();
    scheduleNext(sessionId);

    return () => {
      stopPolling('unmount', sessionId);
      hasStartedRef.current = false;
    };
  }, [enabled, clearTimer, scheduleNext, stopPolling]);

  return {
    hasTimeout,
    reset: () => {
      const sessionId = sessionIdRef.current + 1;
      sessionIdRef.current = sessionId;
      stopStateRef.current = { sessionId, stopped: false };
      attemptsRef.current = 0;
      setHasTimeout(false);
      clearTimer();

      if (!enabled) return;

      hasStartedRef.current = true;
      onStartRef.current?.();
      scheduleNext(sessionId);
    },
  };
}
