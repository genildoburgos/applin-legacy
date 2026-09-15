import { metadata } from "./page";

describe("home metadata", () => {
  // Canonical Domain Invariant — home institucional
  it("uses the canonical public domain", () => {
    const canonical = metadata.alternates?.canonical;
    expect(String(canonical)).toMatch(/^https:\/\/applin\.com\.br(?:\/|$)/);
    const metadataBase = metadata.metadataBase;
    const origin = metadataBase instanceof URL ? metadataBase.origin : String(metadataBase);
    expect(origin).toBe("https://applin.com.br");
  });
});
