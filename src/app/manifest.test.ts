import { describe, it, expect } from "vitest";
import manifest from "./manifest";

describe("PWA Web App Manifest (manifest.ts)", () => {
  it("returns valid metadata for web app manifest", () => {
    const data = manifest();

    expect(data.name).toContain("Applin");
    expect(data.short_name).toBe("Applin");
    expect(data.start_url).toBe("/");
    expect(data.display).toBe("standalone");
    expect(data.background_color).toBe("#ffffff");
    expect(data.theme_color).toBe("#112640");
    expect(data.icons).toBeDefined();
    expect(data.icons?.length).toBeGreaterThan(0);
  });
});
