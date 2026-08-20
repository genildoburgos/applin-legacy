import { metadata } from "./page";

describe("editorial home metadata", () => {
  // Feature: seo-media-portal-foundation, Property 8: Canonical Domain Invariant
  it("uses the canonical public domain", () => {
    const canonical = metadata.alternates?.canonical;
    expect(String(canonical)).toMatch(/^https:\/\/applin\.com\.br(?:\/|$)/);
    expect(metadata.metadataBase?.origin).toBe("https://applin.com.br");
  });
});
