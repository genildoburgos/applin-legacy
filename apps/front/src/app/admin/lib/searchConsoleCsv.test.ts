import { describe, expect, it } from "vitest";
import { matchSearchConsoleMetrics, normalizeSearchConsoleUrl, parseSearchConsoleCsv } from "./searchConsoleCsv";

describe("searchConsoleCsv", () => {
  it("normalizes Search Console URLs", () => {
    expect(normalizeSearchConsoleUrl("https://applin.com.br/blog/curriculo-para-servicos-gerais?x=1#top")).toBe("/blog/curriculo-para-servicos-gerais");
    expect(normalizeSearchConsoleUrl("/blog/curriculo-ats-o-que-e/")).toBe("/blog/curriculo-ats-o-que-e");
  });

  it("parses Portuguese CSV exports", () => {
    const result = parseSearchConsoleCsv("Página,Cliques,Impressões,CTR,Posição\nhttps://applin.com.br/blog/a,2,100,2%,12.5");
    expect(result.errors).toEqual([]);
    expect(result.metrics).toEqual([
      {
        url: "/blog/a",
        clicks: 2,
        impressions: 100,
        ctr: 0.02,
        position: 12.5,
      },
    ]);
  });

  it("matches metrics by normalized URL and reports unmatched URLs", () => {
    const result = matchSearchConsoleMetrics(["/blog/a"], [
      { url: "https://applin.com.br/blog/a?utm=1", clicks: 1, impressions: 10, ctr: 0.1, position: 4 },
      { url: "/blog/b", clicks: 0, impressions: 3, ctr: 0, position: 40 },
    ]);

    expect(result.byUrl["/blog/a"]?.clicks).toBe(1);
    expect(result.unmatchedUrls).toEqual(["/blog/b"]);
  });
});
