import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { renderHook, act } from '@testing-library/react';
import { useKitCandidaturaAnalytics } from './useKitCandidaturaAnalytics';
import type { KitCandidaturaStep } from '../domain';
import * as analyticsModule from '@/lib/analytics';

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
}));

const trackEventMock = vi.mocked(analyticsModule.trackEvent);

describe('Kit Candidatura - Analytics (Property Tests)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Property 11: Analytics step-viewed event deduplication', () => {
    it('fires exactly once per unique step until user navigates away and returns', () => {
      const steps: KitCandidaturaStep[] = [
        'email', 'situation', 'experience', 'job', 'resume', 'plans', 'conclusion',
      ];
      const stepSequence = fc.array(fc.constantFrom(...steps), { minLength: 1, maxLength: 30 });

      fc.assert(
        fc.property(stepSequence, (sequence) => {
          trackEventMock.mockClear();

          const { result } = renderHook(() => useKitCandidaturaAnalytics());
          const sessionId = 'test-session';

          for (const step of sequence) {
            act(() => {
              result.current.trackStepViewed(step, sessionId);
            });
          }

          // Count unique transitions: event should fire on each step change
          let expectedCalls = 1; // First call always fires
          for (let i = 1; i < sequence.length; i++) {
            if (sequence[i] !== sequence[i - 1]) {
              expectedCalls++;
            }
          }

          expect(trackEventMock).toHaveBeenCalledTimes(expectedCalls);
        }),
        { numRuns: 100 },
      );
    });
  });
});
