import { describe, expect, it } from "vitest";
import { allowsStoredUiLanguage, getRouteHtmlLang, getRouteUiLanguage, isBlogRoute } from "@/lib/seo/route-locale";

describe("route locale policy", () => {
  it("maps blog routes to the expected initial html lang", () => {
    expect(getRouteHtmlLang("/blog/curriculo-ats-o-que-e")).toBe("pt-BR");
    expect(getRouteHtmlLang("/en/blog/what-is-an-ats-resume")).toBe("en-US");
    expect(getRouteHtmlLang("/es/blog/que-es-un-curriculum-ats")).toBe("es-ES");
    expect(getRouteHtmlLang("/en/terms")).toBe("en-US");
    expect(getRouteHtmlLang("/es/privacidad")).toBe("es-ES");
  });

  it("keeps unprefixed commercial and public pages in Portuguese", () => {
    expect(getRouteUiLanguage("/")).toBe("pt");
    expect(getRouteUiLanguage("/curriculo-para-estagio")).toBe("pt");
    expect(getRouteUiLanguage("/curriculo-primeiro-emprego")).toBe("pt");
    expect(getRouteUiLanguage("/lp/google")).toBe("pt");
    expect(getRouteUiLanguage("/lp/template-gratis")).toBe("pt");
  });

  it("does not allow saved UI language to translate SEO landing pages automatically", () => {
    expect(allowsStoredUiLanguage("/curriculo-com-ia")).toBe(false);
    expect(allowsStoredUiLanguage("/curriculo-para-estagio")).toBe(false);
    expect(allowsStoredUiLanguage("/lp/instagram")).toBe(false);
    expect(allowsStoredUiLanguage("/blog/curriculo-primeiro-emprego-sem-experiencia")).toBe(false);
  });

  it("allows stored UI language only on operational flows", () => {
    expect(allowsStoredUiLanguage("/canvas")).toBe(true);
    expect(allowsStoredUiLanguage("/canvas/resultado")).toBe(true);
    expect(allowsStoredUiLanguage("/pedido/ord_123")).toBe(true);
    expect(allowsStoredUiLanguage("/feedback")).toBe(true);
    expect(allowsStoredUiLanguage("/unsubscribe/token")).toBe(true);
  });

  it("identifies localized blog routes explicitly", () => {
    expect(isBlogRoute("/blog")).toBe(true);
    expect(isBlogRoute("/en/blog")).toBe(true);
    expect(isBlogRoute("/es/blog/que-es-un-curriculum-ats")).toBe(true);
    expect(isBlogRoute("/curriculo-com-ia")).toBe(false);
  });
});
