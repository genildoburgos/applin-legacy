import fc from "fast-check";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { BLOG_LOCALE_CONFIG } from "@/content/blog/config";
import { getRouteHtmlLang, getRouteUiLanguage } from "./route-locale";
import { getSeoRedirects } from "./redirects";

const propertyOptions = { numRuns: 100 } as const;

describe("consolidação SEO PT-BR", () => {
  it("mantém locale fixo para qualquer rota", () => {
    expect(Object.keys(BLOG_LOCALE_CONFIG)).toEqual(["pt-BR"]);
    fc.assert(fc.property(fc.webPath(), (path) => {
      expect(getRouteHtmlLang(path)).toBe("pt-BR");
      expect(getRouteUiLanguage(path)).toBe("pt");
    }), propertyOptions);
  });

  it("gera somente URLs canônicas permitidas no sitemap", () => {
    const entries = sitemap();
    expect(entries.length).toBeLessThanOrEqual(1000);
    expect(new Set(entries.map(({ url }) => url)).size).toBe(entries.length);
    fc.assert(fc.property(fc.constantFrom(...entries), ({ url }) => {
      expect(url).toMatch(/^https:\/\/applin\.com\.br(?:\/|$)/);
      expect(url).not.toMatch(/[?]|\/(?:en|es)(?:\/|$)/);
      expect(new URL(url).pathname).not.toMatch(/^\/(?:precos|modelos|curriculo-com-ia|lp)(?:\/|$)/);
      expect(url).not.toBe("https://applin.com.br/blog");
    }), propertyOptions);
  });

  it("não cria chains de redirect", () => {
    const redirects = getSeoRedirects();
    const sources = new Set(redirects.map(({ source }) => source));
    fc.assert(fc.property(fc.constantFrom(...redirects), ({ destination }) => {
      expect(sources.has(destination)).toBe(false);
    }), propertyOptions);
  });
});
