import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { POLLING_MAX_ATTEMPTS } from '../../lib/constants';

/**
 * Property 8: Polling termination at maximum duration.
 *
 * This test validates the polling logic in isolation without rendering the component.
 * For any sequence of non-terminal poll responses, the poller stops after
 * POLLING_MAX_ATTEMPTS (120) polls and transitions to timeout state.
 */

type PollResponse = 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

interface PollResult {
  finalStatus: 'completed' | 'failed' | 'timeout' | 'queued' | 'processing';
  pollCount: number;
}

function simulatePolling(responses: PollResponse[]): PollResult {
  let pollCount = 0;

  for (let i = 0; i < responses.length; i++) {
    pollCount++;

    if (pollCount > POLLING_MAX_ATTEMPTS) {
      return { finalStatus: 'timeout', pollCount: pollCount - 1 };
    }

    const status = responses[i];
    if (status === 'COMPLETED') {
      return { finalStatus: 'completed', pollCount };
    }
    if (status === 'FAILED') {
      return { finalStatus: 'failed', pollCount };
    }
  }

  // If we exhausted the response array without terminal state
  if (pollCount >= POLLING_MAX_ATTEMPTS) {
    return { finalStatus: 'timeout', pollCount };
  }

  // Still going — return last known status
  const lastResponse = responses[responses.length - 1];
  return {
    finalStatus: lastResponse === 'PROCESSING' ? 'processing' : 'queued',
    pollCount,
  };
}

describe('Kit Candidatura - Polling (Property Tests)', () => {
  describe('Property 8: Polling termination at maximum duration', () => {
    it('terminates with terminal status if received before max attempts', () => {
      const nonTerminal = fc.constantFrom<PollResponse>('QUEUED', 'PROCESSING');
      const terminal = fc.constantFrom<PollResponse>('COMPLETED', 'FAILED');

      // Generate a sequence of non-terminal followed by a terminal response
      const responseSeq = fc.tuple(
        fc.array(nonTerminal, { minLength: 0, maxLength: POLLING_MAX_ATTEMPTS - 1 }),
        terminal,
      ).map(([prefix, end]) => [...prefix, end]);

      fc.assert(
        fc.property(responseSeq, (responses) => {
          const result = simulatePolling(responses);
          expect(result.finalStatus).toMatch(/^(completed|failed)$/);
          expect(result.pollCount).toBeLessThanOrEqual(POLLING_MAX_ATTEMPTS);
        }),
        { numRuns: 100 },
      );
    });

    it('terminates with timeout after exactly POLLING_MAX_ATTEMPTS non-terminal responses', () => {
      const nonTerminal = fc.constantFrom<PollResponse>('QUEUED', 'PROCESSING');
      const longSeq = fc.array(nonTerminal, {
        minLength: POLLING_MAX_ATTEMPTS + 1,
        maxLength: POLLING_MAX_ATTEMPTS + 50,
      });

      fc.assert(
        fc.property(longSeq, (responses) => {
          const result = simulatePolling(responses);
          expect(result.finalStatus).toBe('timeout');
          expect(result.pollCount).toBe(POLLING_MAX_ATTEMPTS);
        }),
        { numRuns: 100 },
      );
    });

    it('poll count never exceeds POLLING_MAX_ATTEMPTS', () => {
      const anyResponse = fc.constantFrom<PollResponse>('QUEUED', 'PROCESSING', 'COMPLETED', 'FAILED');
      const anySeq = fc.array(anyResponse, { minLength: 1, maxLength: 200 });

      fc.assert(
        fc.property(anySeq, (responses) => {
          const result = simulatePolling(responses);
          expect(result.pollCount).toBeLessThanOrEqual(POLLING_MAX_ATTEMPTS);
        }),
        { numRuns: 200 },
      );
    });
  });
});
