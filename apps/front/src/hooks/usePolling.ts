import { useEffect, useRef, useState, useCallback } from 'react';

type BackoffStrategy = number[];

export interface PollingOptions {
  enabled: boolean;
  strategy?: BackoffStrategy | number;
  maxAttempts?: number;
  onTimeout?: () => void;
}

const DEFAULT_BACKOFF = [0, 5000, 10000, 20000, 30000, 60000];

export function usePolling(
  callback: () => void | Promise<void>,
  options: PollingOptions | number | null
) {
  const opts: PollingOptions =
    typeof options === 'number'
      ? { enabled: true, strategy: options }
      : options === null
      ? { enabled: false }
      : options;

  const { enabled, strategy = DEFAULT_BACKOFF, maxAttempts, onTimeout } = opts;
  const savedCallback = useRef(callback);
  const inFlightRef = useRef(false);
  const isCanceledRef = useRef(false);
  const attemptsRef = useRef(0);
  const timeoutIdRef = useRef<number | null>(null);

  const [hasTimeout, setHasTimeout] = useState(false);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  const scheduleNext = useCallback(() => {
    if (!enabled || isCanceledRef.current) return;

    if (maxAttempts !== undefined && attemptsRef.current >= maxAttempts) {
      setHasTimeout(true);
      if (onTimeout) onTimeout();
      return;
    }

    let delay = 5000; // default fallback
    if (typeof strategy === 'number') {
      delay = strategy;
    } else if (Array.isArray(strategy)) {
      const idx = Math.min(attemptsRef.current, strategy.length - 1);
      delay = strategy[idx];
    }

    attemptsRef.current++;

    timeoutIdRef.current = window.setTimeout(async () => {
      if (inFlightRef.current || isCanceledRef.current) return;

      inFlightRef.current = true;
      try {
        await Promise.resolve(savedCallback.current());
      } catch (error: unknown) {
        // Stop polling on 401
        const err = error as Record<string, unknown>;
        const status = err?.status ?? (err?.response as Record<string, unknown>)?.status;
        const message = typeof err?.message === 'string' ? err.message : '';
        
        if (status === 401 || message.includes('401')) {
          isCanceledRef.current = true;
        }
      } finally {
        inFlightRef.current = false;
        scheduleNext();
      }
    }, delay);
  }, [enabled, strategy, maxAttempts, onTimeout]);

  useEffect(() => {
    isCanceledRef.current = false;
    attemptsRef.current = 0;
    setHasTimeout(false);
    
    if (timeoutIdRef.current !== null) {
      clearTimeout(timeoutIdRef.current);
    }

    if (enabled) {
      scheduleNext();
    }

    return () => {
      isCanceledRef.current = true;
      if (timeoutIdRef.current !== null) {
        clearTimeout(timeoutIdRef.current);
      }
    };
  }, [enabled, scheduleNext]);

  return {
    hasTimeout,
    reset: () => {
      if (timeoutIdRef.current !== null) {
        clearTimeout(timeoutIdRef.current);
      }
      isCanceledRef.current = false;
      attemptsRef.current = 0;
      setHasTimeout(false);
      scheduleNext();
    }
  };
}
