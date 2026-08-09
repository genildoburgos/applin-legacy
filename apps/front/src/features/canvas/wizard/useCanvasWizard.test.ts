import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { trackEvent } from '@/lib/analytics';
import { useCanvasWizard } from './useCanvasWizard';

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
}));

describe('useCanvasWizard', () => {
  const getAnalyticsParams = (step: 'language' | 'template' | 'resume' | 'job' | 'email_generation' | 'review' | 'result') => ({ step });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
  });

  it('tracks viewed steps and navigation actions', () => {
    const { result } = renderHook(() => useCanvasWizard({
      mounted: true,
      getAnalyticsParams,
    }));

    expect(trackEvent).toHaveBeenCalledWith('canvas_step_viewed', { step: 'language' });

    act(() => {
      result.current.goNext();
    });

    expect(result.current.step).toBe('template');
    expect(trackEvent).toHaveBeenCalledWith('canvas_step_viewed', { step: 'template' });

    act(() => {
      result.current.goBack();
    });

    expect(result.current.step).toBe('language');
    expect(trackEvent).toHaveBeenCalledWith('canvas_step_back_clicked', { step: 'template' });
  });

  it('moves through the complete ordered flow without duplicating viewed events', () => {
    const { result } = renderHook(() => useCanvasWizard({
      mounted: true,
      getAnalyticsParams,
    }));

    for (let index = 0; index < 5; index += 1) {
      act(() => {
        result.current.goNext();
      });
    }

    expect(result.current.step).toBe('review');
    expect(vi.mocked(trackEvent).mock.calls.filter((call) => call[0] === 'canvas_step_viewed')).toHaveLength(6);
  });
});
