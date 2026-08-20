import fc from "fast-check";
import { resolveEditorialNavHref } from "./resolveNavHref";

describe("resolveEditorialNavHref", () => {
  // Feature: seo-media-portal-foundation, Property 5: Navigation Anchor Resolution
  it("keeps home anchors local and prefixes them elsewhere", () => {
    const anchor = fc.stringMatching(/^[a-z][a-z0-9-]{0,30}$/).map((value) => `#${value}`);
    fc.assert(fc.property(anchor, fc.string().filter((path) => path !== "/"), (href, path) => {
      expect(resolveEditorialNavHref(href, "/")).toBe(href);
      expect(resolveEditorialNavHref(href, path)).toBe(`/${href}`);
    }), { numRuns: 100 });
  });
});
