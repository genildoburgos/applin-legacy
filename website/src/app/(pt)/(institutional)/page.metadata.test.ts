import { metadata } from "./page";

describe("home metadata", () => {
  // Canonical Domain Invariant — home institucional
  it("uses the canonical public domain", () => {
    const canonical = metadata.alternates?.canonical;
    expect(String(canonical)).toMatch(/^https:\/\/applin\.com\.br(?:\/|$)/);
    expect(metadata.metadataBase?.origin).toBe("https://applin.com.br");
  });
});
