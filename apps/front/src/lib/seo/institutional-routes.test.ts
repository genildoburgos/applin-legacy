import { describe, expect, it } from "vitest";
import {
  findInstitutionalRouteByPath,
  getEquivalentInstitutionalRoute,
  getInstitutionalRouteAlternates,
  getInstitutionalRoutePath,
  getLocalizedInstitutionalHref,
} from "@/lib/seo/institutional-routes";

describe("institutional route localization", () => {
  it("maps support and legal routes across PT, EN and ES", () => {
    expect(getInstitutionalRoutePath("ajuda", "en")).toBe("/en/help");
    expect(getInstitutionalRoutePath("termos", "en")).toBe("/en/terms");
    expect(getInstitutionalRoutePath("privacidade", "es")).toBe("/es/privacidad");
    expect(getInstitutionalRoutePath("reembolso", "es")).toBe("/es/reembolso");
  });

  it("switches between equivalent localized institutional routes", () => {
    expect(getEquivalentInstitutionalRoute("/ajuda", "en")).toBe("/en/help");
    expect(getEquivalentInstitutionalRoute("/en/help", "es")).toBe("/es/ayuda");
    expect(getEquivalentInstitutionalRoute("/es/terminos", "pt")).toBe("/termos");
  });

  it("derives footer/header links from the current route locale", () => {
    expect(getLocalizedInstitutionalHref("/en/pricing", "ajuda")).toBe("/en/help");
    expect(getLocalizedInstitutionalHref("/es/precios", "termos")).toBe("/es/terminos");
    expect(getLocalizedInstitutionalHref("/curriculo-com-ia", "reembolso")).toBe("/reembolso");
  });

  it("emits complete hreflang alternates for localized legal pages", () => {
    expect(getInstitutionalRouteAlternates("privacidade")).toEqual({
      "pt-BR": "/privacidade",
      "en-US": "/en/privacy",
      "es-ES": "/es/privacidad",
      "x-default": "/en/privacy",
    });
  });

  it("recognizes localized free template routes", () => {
    expect(findInstitutionalRouteByPath("/en/free-resume-template")).toMatchObject({
      routeId: "template-gratis",
      locale: "en",
    });
    expect(findInstitutionalRouteByPath("/es/plantilla-curriculum-gratis")).toMatchObject({
      routeId: "template-gratis",
      locale: "es",
    });
  });
});
