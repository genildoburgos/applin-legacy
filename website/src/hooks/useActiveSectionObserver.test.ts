import fc from "fast-check";
import { pickTopmostVisible } from "./useActiveSectionObserver";

describe("pickTopmostVisible", () => {
  // Feature: seo-media-portal-foundation, Property 6: Active Section Detection
  it("selects the visible section with the smallest top position", () => {
    fc.assert(fc.property(fc.uniqueArray(fc.record({
      id: fc.string({ minLength: 1 }),
      isIntersecting: fc.boolean(),
      top: fc.integer(),
    }), { selector: (section) => section.id }), (sections) => {
      const expected = sections.filter((section) => section.isIntersecting).toSorted((a, b) => a.top - b.top)[0]?.id ?? null;
      expect(pickTopmostVisible(sections)).toBe(expected);
    }), { numRuns: 100 });
  });
});
