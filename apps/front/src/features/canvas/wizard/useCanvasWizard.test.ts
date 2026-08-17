import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { trackEvent } from '@/lib/analytics';
import { useCanvasWizard } from './useCanvasWizard';
import type { CanvasStep } from '@/features/canvas/domain';

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
}));

describe('useCanvasWizard', () => {
  const getAnalyticsParams = (step: CanvasStep | 'result') => ({ step });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
  });

  it('tracks viewed steps and navigation actions', () => {
    const { result } = renderHook(() => useCanvasWizard({
      mounted: true,
      getAnalyticsParams,
      initialStep: 'job',
    }));

    expect(trackEvent).toHaveBeenCalledWith('canvas_step_viewed', { step: 'job' });

    act(() => {
      result.current.goNext();
    });

    expect(result.current.step).toBe('situation');
    expect(trackEvent).toHaveBeenCalledWith('canvas_step_viewed', { step: 'situation' });

    act(() => {
      result.current.goBack();
    });

    expect(result.current.step).toBe('job');
    expect(vi.mocked(trackEvent).mock.calls).toContainEqual([
      'canvas_step_back_clicked',
      { step: 'situation' },
    ]);
  });

  it('moves through the complete ordered flow without duplicating viewed events', () => {
    const { result } = renderHook(() => useCanvasWizard({
      mounted: true,
      getAnalyticsParams,
      initialStep: 'profession',
    }));

    for (let index = 0; index < 5; index += 1) {
      act(() => {
        result.current.goNext();
      });
    }

    expect(result.current.step).toBe('offer');
    expect(vi.mocked(trackEvent).mock.calls.filter((call) => call[0] === 'canvas_step_viewed')).toHaveLength(6);
  });
});
