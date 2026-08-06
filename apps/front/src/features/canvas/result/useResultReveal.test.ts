import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { REVEAL_ORDER } from '@/features/canvas/domain';
import { useResultReveal } from './useResultReveal';

describe('useResultReveal', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('reveals sections in order and calls onComplete once', () => {
    const onComplete = vi.fn();
    const { result } = renderHook(() => useResultReveal({ delayMs: 100, onComplete }));

    act(() => {
      result.current.startRevealSequence();
    });

    expect(result.current.revealedSections).toEqual([]);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.revealedSections).toEqual([REVEAL_ORDER[0]]);

    act(() => {
      vi.advanceTimersByTime(100 * (REVEAL_ORDER.length - 1));
    });

    expect(result.current.revealedSections).toEqual(REVEAL_ORDER);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('clears pending reveal timers on unmount', () => {
    const onComplete = vi.fn();
    const { result, unmount } = renderHook(() => useResultReveal({ delayMs: 100, onComplete }));

    act(() => {
      result.current.startRevealSequence();
    });

    unmount();

    act(() => {
      vi.runOnlyPendingTimers();
    });

    expect(onComplete).not.toHaveBeenCalled();
  });
});
