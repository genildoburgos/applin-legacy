export type AssistantTypingStep = 'objective' | 'context' | 'freeText';

const DEFAULT_TYPING_DELAYS_MS: Record<AssistantTypingStep, number> = {
  objective: 620,
  context: 720,
  freeText: 840,
};

const REDUCED_MOTION_TYPING_DELAY_MS = 120;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }

  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function getAssistantTypingDelay(step: AssistantTypingStep): number {
  return prefersReducedMotion()
    ? REDUCED_MOTION_TYPING_DELAY_MS
    : DEFAULT_TYPING_DELAYS_MS[step];
}
