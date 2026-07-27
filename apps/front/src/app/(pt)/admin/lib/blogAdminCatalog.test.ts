import { describe, expect, it } from "vitest";
import { getAdminBlogCatalog } from "./blogAdminCatalog";

describe("blogAdminCatalog", () => {
  it("derives serializable rows from the blog registry", () => {
    const catalog = getAdminBlogCatalog();
    const first = catalog[0];

    expect(catalog.length).toBeGreaterThan(0);
    expect(first).toBeDefined();
    expect(JSON.stringify(first)).not.toContain("contentLoader");
    expect(first?.manifestPath).toMatch(/^apps\/front\/src\/content\/blog\/.+\/manifest\.ts$/);
    expect(first?.url).toMatch(/^\/(en\/|es\/)?blog\//);
  });
});
