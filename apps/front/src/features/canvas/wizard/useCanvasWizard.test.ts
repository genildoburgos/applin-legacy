import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { trackEvent } from '@/lib/analytics';
import { useCanvasWizard } from './useCanvasWizard';

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
}));

describe('useCanvasWizard', () => {
  const getAnalyticsParams = (step: 'resume' | 'job' | 'result') => ({ step });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
  });

  it('tracks viewed steps and navigation actions', () => {
    const { result } = renderHook(() => useCanvasWizard({
      mounted: true,
      getAnalyticsParams,
    }));

    expect(trackEvent).toHaveBeenCalledWith('canvas_step_viewed', { step: 'resume' });

    act(() => {
      result.current.completeResumeStep();
    });

    expect(result.current.step).toBe('job');
    expect(trackEvent).toHaveBeenCalledWith('canvas_step_completed', { step: 'resume' });
    expect(trackEvent).toHaveBeenCalledWith('canvas_step_viewed', { step: 'job' });

    act(() => {
      result.current.handleBackToResume();
    });

    expect(result.current.step).toBe('resume');
    expect(trackEvent).toHaveBeenCalledWith('canvas_step_back_clicked', { step: 'job' });
  });

  it('auto-advances and can reset resume completion tracking', () => {
    vi.useFakeTimers();

    const { result } = renderHook(() => useCanvasWizard({
      mounted: true,
      getAnalyticsParams,
    }));

    act(() => {
      result.current.scheduleResumeAutoAdvance(800);
      vi.advanceTimersByTime(800);
    });

    expect(result.current.step).toBe('job');

    act(() => {
      result.current.handleBackToResume();
      result.current.completeResumeStep();
      result.current.resetResumeCompletionTracking();
      result.current.handleBackToResume();
      result.current.completeResumeStep();
    });

    const completedCalls = vi.mocked(trackEvent).mock.calls.filter(
      (call) => call[0] === 'canvas_step_completed',
    );
    expect(completedCalls).toHaveLength(2);
  });
});
