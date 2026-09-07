import fc from "fast-check";
import { blogPostsFromRegistry } from "@/content/blog/registry";
import { buildHomeEditorialData, CLUSTER_TO_SECTION, getBlogSectionHref } from "./homeData";

describe("buildHomeEditorialData", () => {
  // Feature: seo-media-portal-foundation, Property 4: Home Section Data Transformation Preserves Articles
  it("only places input articles in their mapped sections", () => {
    fc.assert(fc.property(fc.subarray(blogPostsFromRegistry), (articles) => {
      const data = buildHomeEditorialData(articles);
      if (data.featured) expect(articles).toContain(data.featured);
      expect(data.secondary).not.toContain(data.featured);
      for (const [section, sectionArticles] of Object.entries(data.byTheme)) {
        for (const article of sectionArticles) {
          expect(articles).toContain(article);
          expect(CLUSTER_TO_SECTION[article.cluster]).toBe(section);
        }
      }
    }), { numRuns: 100 });
  });
});

describe("blog section links", () => {
  it("maps clusters to real blog section anchors", () => {
    expect(getBlogSectionHref("plataformas-recrutamento")).toBe("/blog#emprego");
    expect(getBlogSectionHref("profissoes-oficios")).toBe("/blog#profissoes");
    expect(getBlogSectionHref("ats-fundamentos")).toBe("/blog#curriculo");
    expect(getBlogSectionHref("formatacao-legibilidade")).toBe("/blog#curriculo");
  });
});
