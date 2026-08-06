import { useCallback, useEffect, useRef, useState } from 'react';
import { REVEAL_ORDER, type RevealSection } from '@/features/canvas/domain';

interface UseResultRevealOptions {
  delayMs?: number;
  onComplete?: () => void;
}

const DEFAULT_REVEAL_DELAY_MS = 300;

export function useResultReveal(options: UseResultRevealOptions = {}) {
  const delayMs = options.delayMs ?? DEFAULT_REVEAL_DELAY_MS;
  const onCompleteRef = useRef(options.onComplete);
  const timeoutRefs = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [revealedSections, setRevealedSections] = useState<RevealSection[]>([]);

  useEffect(() => {
    onCompleteRef.current = options.onComplete;
  }, [options.onComplete]);

  const clearRevealTimers = useCallback(() => {
    timeoutRefs.current.forEach((timeoutId) => clearTimeout(timeoutId));
    timeoutRefs.current = [];
  }, []);

  const startRevealSequence = useCallback(() => {
    clearRevealTimers();
    setRevealedSections([]);

    REVEAL_ORDER.forEach((section, index) => {
      const timeoutId = setTimeout(() => {
        setRevealedSections((previousSections) =>
          previousSections.includes(section)
            ? previousSections
            : [...previousSections, section],
        );

        if (index === REVEAL_ORDER.length - 1) {
          onCompleteRef.current?.();
        }
      }, index * delayMs);

      timeoutRefs.current.push(timeoutId);
    });
  }, [clearRevealTimers, delayMs]);

  const showAllSections = useCallback(() => {
    clearRevealTimers();
    setRevealedSections([...REVEAL_ORDER]);
  }, [clearRevealTimers]);

  const revealSection = useCallback((section: RevealSection) => {
    setRevealedSections((sections) =>
      sections.includes(section) ? sections : [...sections, section],
    );
  }, []);

  const resetReveal = useCallback(() => {
    clearRevealTimers();
    setRevealedSections([]);
  }, [clearRevealTimers]);

  useEffect(() => clearRevealTimers, [clearRevealTimers]);

  return {
    revealedSections,
    startRevealSequence,
    showAllSections,
    revealSection,
    resetReveal,
  };
}
