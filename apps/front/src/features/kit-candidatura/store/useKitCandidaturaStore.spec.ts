import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { useKitCandidaturaStore } from './useKitCandidaturaStore';
import type { KitCandidaturaSituation, KitCandidaturaExperience } from '../domain';

describe('Kit Candidatura - Store (Property Tests)', () => {
  beforeEach(() => {
    localStorage.clear();
    useKitCandidaturaStore.getState().resetFlow();
  });

  describe('Property 4: Single-select option group mutual exclusivity', () => {
    it('situation: last selection wins, exactly one value stored', () => {
      const situations: KitCandidaturaSituation[] = [
        'working_change', 'unemployed', 'returning', 'first_job', 'career_change',
      ];
      const selectionSeq = fc.array(fc.constantFrom(...situations), { minLength: 1, maxLength: 20 });

      fc.assert(
        fc.property(selectionSeq, (selections) => {
          const store = useKitCandidaturaStore.getState();
          for (const situation of selections) {
            store.updateDraft({ situation });
          }
          const finalState = useKitCandidaturaStore.getState();
          const lastSelection = selections[selections.length - 1];
          expect(finalState.draft.situation).toBe(lastSelection);
        }),
        { numRuns: 100 },
      );
    });

    it('experience: last selection wins, exactly one value stored', () => {
      const experiences: KitCandidaturaExperience[] = [
        'formal', 'self_employed', 'odd_jobs', 'mixed', 'new_area',
      ];
      const selectionSeq = fc.array(fc.constantFrom(...experiences), { minLength: 1, maxLength: 20 });

      fc.assert(
        fc.property(selectionSeq, (selections) => {
          const store = useKitCandidaturaStore.getState();
          for (const experienceType of selections) {
            store.updateDraft({ experienceType });
          }
          const finalState = useKitCandidaturaStore.getState();
          const lastSelection = selections[selections.length - 1];
          expect(finalState.draft.experienceType).toBe(lastSelection);
        }),
        { numRuns: 100 },
      );
    });
  });

  describe('Property 10: Idempotency key constraints and reuse', () => {
    it('generated keys have length between 16 and 128', () => {
      // Reset multiple times to get different keys
      fc.assert(
        fc.property(fc.integer({ min: 1, max: 50 }), () => {
          useKitCandidaturaStore.getState().resetFlow();
          const state = useKitCandidaturaStore.getState();
          expect(state.draft.createIdempotencyKey.length).toBeGreaterThanOrEqual(16);
          expect(state.draft.createIdempotencyKey.length).toBeLessThanOrEqual(128);
          expect(state.draft.finalizeIdempotencyKey.length).toBeGreaterThanOrEqual(16);
          expect(state.draft.finalizeIdempotencyKey.length).toBeLessThanOrEqual(128);
        }),
        { numRuns: 50 },
      );
    });

    it('keys are preserved across updateDraft calls (no regeneration)', () => {
      const store = useKitCandidaturaStore.getState();
      const originalCreateKey = store.draft.createIdempotencyKey;
      const originalFinalizeKey = store.draft.finalizeIdempotencyKey;

      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 50 }),
          (email) => {
            useKitCandidaturaStore.getState().updateDraft({ email });
            const state = useKitCandidaturaStore.getState();
            expect(state.draft.createIdempotencyKey).toBe(originalCreateKey);
            expect(state.draft.finalizeIdempotencyKey).toBe(originalFinalizeKey);
          },
        ),
        { numRuns: 50 },
      );
    });
  });
});
