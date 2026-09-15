import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { formatCurrency } from "./billing";

describe("Billing & Currency Formatter", () => {
  it("should format any finite number as valid Brazilian Real (BRL) currency", () => {
    fc.assert(
      fc.property(
        fc.double({ min: -1_000_000_000, max: 1_000_000_000, noNaN: true }),
        (val) => {
          const result = formatCurrency(val);
          // Invariant 1: Result must contain 'R$'
          expect(result).toMatch(/R\$/);
          // Invariant 2: Result must contain comma as decimal separator (pt-BR format)
          expect(result).toContain(",");
          // Invariant 3: Result must end with 2 decimal digits
          expect(result).toMatch(/,\d{2}$/);
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it("should correctly handle zero and boundary values", () => {
    expect(formatCurrency(0)).toMatch(/R\$\s?0,00/);
    expect(formatCurrency(100)).toMatch(/R\$\s?100,00/);
    expect(formatCurrency(1250.5)).toMatch(/R\$\s?1\.250,50/);
  });
});
