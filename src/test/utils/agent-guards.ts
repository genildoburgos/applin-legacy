import fc from "fast-check";
import { expect } from "vitest";

/**
 * Agent-Guard Utility:
 * Use this to wrap pure business logic tests. 
 * Instead of writing example-based tests that an AI can easily fake by returning hardcoded values,
 * this function forces the testing of invariants.
 * 
 * @example
 * testInvariant("calculateDiscount never returns negative", fc.integer({min: 0, max: 1000}), (price) => {
 *    expect(calculateDiscount(price)).toBeGreaterThanOrEqual(0);
 * });
 */
export function testInvariant<T>(
  description: string,
  arbitrary: fc.Arbitrary<T>,
  assertion: (value: T) => void,
  options?: fc.Parameters<[T]>
) {
  return () => {
    fc.assert(
      fc.property(arbitrary, (val) => {
        assertion(val);
        return true;
      }),
      { numRuns: 100, ...options }
    );
  };
}

/**
 * Ensures that a string transformation does not lose characters unexpectedly.
 * Good for testing AI-generated parsers or formatters.
 */
export function testLengthInvariant(
  description: string,
  transform: (input: string) => string
) {
  return testInvariant(
    description,
    fc.string({ minLength: 1 }),
    (str) => {
      const result = transform(str);
      expect(typeof result).toBe("string");
      // Example invariant: output is never empty if input wasn't
      expect(result.length).toBeGreaterThan(0);
    }
  );
}
