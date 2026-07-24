import { describe, expect, it } from "vitest";
import { shouldHideEditorialLinksForPath } from "@/lib/seo/editorialRoutes";

describe("shouldHideEditorialLinksForPath", () => {
  it("hides editorial links on operational and funnel routes", () => {
    expect(shouldHideEditorialLinksForPath("/canvas")).toBe(true);
    expect(shouldHideEditorialLinksForPath("/pedido/ord_123")).toBe(true);
    expect(shouldHideEditorialLinksForPath("/admin/login")).toBe(true);
    expect(shouldHideEditorialLinksForPath("/unsubscribe/token")).toBe(true);
    expect(shouldHideEditorialLinksForPath("/lp/template-gratis")).toBe(true);
  });

  it("keeps editorial links on public organic routes", () => {
    expect(shouldHideEditorialLinksForPath("/blog")).toBe(false);
    expect(shouldHideEditorialLinksForPath("/curriculo-com-ia")).toBe(false);
  });
});
