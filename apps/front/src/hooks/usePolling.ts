import { useEffect, useRef } from 'react';

export function usePolling(callback: () => void | Promise<void>, delay: number | null) {
  const savedCallback = useRef(callback);
  const inFlightRef = useRef(false);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay === null) return;

    const id = setInterval(() => {
      if (inFlightRef.current) return;

      inFlightRef.current = true;
      Promise.resolve(savedCallback.current())
        .catch(() => {
          // Errors are handled by callers; keep polling alive.
        })
        .finally(() => {
          inFlightRef.current = false;
        });
    }, delay);

    return () => clearInterval(id);
  }, [delay]);
}
