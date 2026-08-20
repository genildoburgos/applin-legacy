import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { computeProgressWidth, formatStepLabel } from './KitCandidaturaStepProgress';

describe('Kit Candidatura - Step Progress (Property Tests)', () => {
  describe('Property 3: Step progress computation', () => {
    it('progress width equals Math.round((current / total) * 100)', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 20 }),
          fc.integer({ min: 1, max: 20 }),
          (current, total) => {
            // Ensure current <= total
            const validCurrent = Math.min(current, total);
            const expected = Math.round((validCurrent / total) * 100);
            expect(computeProgressWidth(validCurrent, total)).toBe(expected);
          },
        ),
        { numRuns: 200 },
      );
    });

    it('formatted label matches pattern "Etapa {current} de {total} — {label}"', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 20 }),
          fc.integer({ min: 1, max: 20 }),
          fc.string({ minLength: 1, maxLength: 60 }),
          (current, total, label) => {
            const result = formatStepLabel(current, total, label);
            const truncatedLabel = label.length > 40 ? label.slice(0, 40) : label;
            expect(result).toBe(`Etapa ${current} de ${total} — ${truncatedLabel}`);
          },
        ),
        { numRuns: 200 },
      );
    });

    it('label is truncated to maximum 40 characters', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 41, maxLength: 100 }),
          (longLabel) => {
            const result = formatStepLabel(1, 7, longLabel);
            // The label portion after "— " should be exactly 40 chars
            const labelPart = result.split(' — ')[1];
            expect(labelPart.length).toBe(40);
          },
        ),
        { numRuns: 100 },
      );
    });
  });
});
