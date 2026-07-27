import { describe, expect, it } from "vitest";
import type { AdminBlogPostRow } from "./blogAdminCatalog";
import { buildBlogDecisionLists, buildPrimaryKeywordCounts, evaluateBlogHealth } from "./blogHealth";

const baseRow: AdminBlogPostRow = {
  articleId: "ats-resume-basics",
  locale: "pt-BR",
  slug: "curriculo-ats-o-que-e",
  url: "/blog/curriculo-ats-o-que-e",
  title: "Currículo ATS: o que é",
  status: "published",
  cluster: "ats-fundamentos",
  searchIntent: "informational",
  priority: "A",
  contentRole: "pillar",
  targetMarket: "BR",
  primaryKeyword: "currículo ats",
  secondaryKeywords: ["curriculo para ats"],
  publishedAt: "2026-01-01",
  updatedAt: "2026-01-15",
  reviewedAt: "2026-01-15",
  sourceCount: 2,
  faqCount: 2,
  relatedCount: 2,
  translationCount: 3,
  hasContent: true,
  manifestPath: "apps/front/src/content/blog/ats-resume-basics/manifest.ts",
  commercialTarget: "/canvas",
  translations: ["pt-BR", "en-US", "es-ES"],
  relatedArticleIds: ["ai-resume-writing"],
};

describe("blogHealth", () => {
  it("flags structural review issues", () => {
    const row = { ...baseRow, sourceCount: 0, reviewedAt: undefined, hasContent: false };
    const result = evaluateBlogHealth(row, undefined, buildPrimaryKeywordCounts([row]), new Date("2026-02-01T00:00:00.000Z"));

    expect(result.status).toBe("needs-review");
    expect(result.reasons).toContain("Publicado sem fontes.");
    expect(result.reasons).toContain("Sem conteúdo carregável.");
  });

  it("classifies quick wins from Search Console metrics", () => {
    const result = evaluateBlogHealth(
      baseRow,
      { url: baseRow.url, clicks: 1, impressions: 100, ctr: 0.005, position: 12 },
      buildPrimaryKeywordCounts([baseRow]),
      new Date("2026-02-01T00:00:00.000Z"),
    );

    expect(result.status).toBe("opportunity");
    expect(result.reasons).toContain("Posição média em faixa de quick win.");
  });

  it("does not classify tiny samples as quick wins", () => {
    const result = evaluateBlogHealth(
      baseRow,
      { url: baseRow.url, clicks: 0, impressions: 1, ctr: 0, position: 12 },
      buildPrimaryKeywordCounts([baseRow]),
      new Date("2026-02-01T00:00:00.000Z"),
    );

    expect(result.status).toBe("healthy");
    expect(result.reasons).not.toContain("Posição média em faixa de quick win.");
  });

  it("does not include tiny-sample position rows in optimize-now decisions", () => {
    const metric = { url: baseRow.url, clicks: 0, impressions: 1, ctr: 0, position: 12 };
    const health = evaluateBlogHealth(
      baseRow,
      metric,
      buildPrimaryKeywordCounts([baseRow]),
      new Date("2026-02-01T00:00:00.000Z"),
    );
    const lists = buildBlogDecisionLists(
      [baseRow],
      { [baseRow.url]: metric },
      { [`${baseRow.articleId}:${baseRow.locale}`]: health },
    );

    expect(lists.optimizeNow).toHaveLength(0);
    expect(lists.observe).toHaveLength(1);
  });

  it("builds decision lists from pure inputs", () => {
    const health = evaluateBlogHealth(
      baseRow,
      { url: baseRow.url, clicks: 1, impressions: 100, ctr: 0.005, position: 12 },
      buildPrimaryKeywordCounts([baseRow]),
      new Date("2026-02-01T00:00:00.000Z"),
    );
    const lists = buildBlogDecisionLists(
      [baseRow],
      { [baseRow.url]: { url: baseRow.url, clicks: 1, impressions: 100, ctr: 0.005, position: 12 } },
      { [`${baseRow.articleId}:${baseRow.locale}`]: health },
    );

    expect(lists.optimizeNow).toHaveLength(1);
    expect(lists.reviewContent).toHaveLength(0);
  });
});
