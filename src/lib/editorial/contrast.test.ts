import fc from "fast-check";
import { contrastRatio, meetsWCAG_AA, relativeLuminance } from "./contrast";

const hexColor = fc.integer({ min: 0, max: 0xffffff }).map((value) => `#${value.toString(16).padStart(6, "0")}`);

describe("editorial color contrast", () => {
  // Feature: seo-media-portal-foundation, Property 1: WCAG AA Contrast Compliance
  it("is symmetric and bounded by the WCAG ratio range", () => {
    fc.assert(fc.property(hexColor, hexColor, (first, second) => {
      expect(contrastRatio(first, second)).toBeCloseTo(contrastRatio(second, first), 12);
      expect(contrastRatio(first, second)).toBeGreaterThanOrEqual(1);
      expect(contrastRatio(first, second)).toBeLessThanOrEqual(21);
    }), { numRuns: 100 });
  });

  it("calculates the WCAG reference endpoints", () => {
    expect(relativeLuminance("#000000")).toBe(0);
    expect(relativeLuminance("#ffffff")).toBe(1);
    expect(contrastRatio("#000", "#fff")).toBe(21);
  });

  it.each([
    ["header text", "#112640", "#F2B705"],
    ["CTA text", "#FFFFFF", "#112640"],
    ["body text", "#171717", "#E5E7EB"],
    ["surface text", "#171717", "#FFFFFF"],
  ])("keeps the %s palette pair AA compliant", (_name: string, text: string, background: string) => {
    expect(meetsWCAG_AA(text, background)).toBe(true);
  });
});
