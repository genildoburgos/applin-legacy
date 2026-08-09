import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";
import {
  buildLocalizedInstitutionalUrl,
  findInstitutionalRouteByPath,
  getEquivalentInstitutionalRoute,
  getInstitutionalRouteAlternates,
  getInstitutionalRoutePath,
  getLocalizedInstitutionalHref,
  INSTITUTIONAL_ROUTE_MAP,
  type InstitutionalRouteId,
} from "@/lib/seo/institutional-routes";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";

const appDir = path.join(process.cwd(), "src/app");

function routePathToPageFileCandidates(routePath: string): string[] {
  const routeSegments = routePath === "/" ? [] : routePath.split("/").filter(Boolean);
  const group = routePath === "/" || (!routePath.startsWith("/en") && !routePath.startsWith("/es"))
    ? "(pt)"
    : routePath.startsWith("/en")
      ? "(en)"
      : "(es)";

  return [
    path.join(appDir, ...routeSegments, "page.tsx"),
    path.join(appDir, group, ...routeSegments, "page.tsx"),
  ];
}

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
      es: "/es/privacidad",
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

  it("publishes only institutional routes that exist in all mapped languages", () => {
    Object.values(INSTITUTIONAL_ROUTE_MAP).forEach((mapping) => {
      Object.values(mapping).forEach((routePath) => {
        expect(routePathToPageFileCandidates(routePath).some(existsSync), routePath).toBe(true);
      });
    });
  });

  it("uses self canonicals for every localized institutional metadata entry", () => {
    const SITE_URL = "https://applin.com.br";
    Object.entries(INSTITUTIONAL_ROUTE_MAP).forEach(([routeId, mapping]) => {
      (["pt", "en", "es"] as const).forEach((locale: RouteUiLanguage) => {
        const metadata = buildInstitutionalMetadata(routeId as InstitutionalRouteId, locale);
        const routePath = mapping[locale];
        // The home canonical is emitted as an absolute URL with trailing slash to avoid
        // Next.js resolving "/" as "https://applin.com.br" (no trailing slash).
        const expectedCanonical = routePath === "/" ? `${SITE_URL}/` : routePath;
        expect(metadata.alternates).toMatchObject({
          canonical: expectedCanonical,
        });
        expect(metadata.openGraph).toMatchObject({
          url: expectedCanonical,
        });
      });
    });
  });

  it("keeps institutional hreflang reciprocal across localized equivalents", () => {
    Object.keys(INSTITUTIONAL_ROUTE_MAP).forEach((routeId) => {
      const alternates = getInstitutionalRouteAlternates(routeId as InstitutionalRouteId);

      Object.entries(alternates).forEach(([hreflang, href]) => {
        if (hreflang === "x-default") return;
        const alternateRoute = findInstitutionalRouteByPath(href);
        expect(alternateRoute, href).not.toBeNull();
        expect(getInstitutionalRouteAlternates(alternateRoute!.routeId)).toEqual(alternates);
      });
    });
  });

  it("preserves acquisition parameters when switching institutional languages", () => {
    expect(
      buildLocalizedInstitutionalUrl(
        "/curriculo-com-ia",
        "?utm_source=google&utm_medium=cpc&utm_campaign=brand&utm_content=headline&token=secret&resumeId=res_1",
        "en",
      ),
    ).toBe("/en/ai-resume-builder?utm_source=google&utm_medium=cpc&utm_campaign=brand&utm_content=headline");
  });
});
