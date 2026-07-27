import { describe, expect, it } from "vitest";
import { matchSearchConsoleMetrics, normalizeSearchConsoleUrl, parseSearchConsoleCsv } from "./searchConsoleCsv";

describe("searchConsoleCsv", () => {
  it("normalizes Search Console URLs", () => {
    expect(normalizeSearchConsoleUrl("https://applin.com.br/blog/curriculo-para-servicos-gerais?x=1#top")).toBe("/blog/curriculo-para-servicos-gerais");
    expect(normalizeSearchConsoleUrl("/blog/curriculo-ats-o-que-e/")).toBe("/blog/curriculo-ats-o-que-e");
  });

  it("parses Portuguese CSV exports", () => {
    const result = parseSearchConsoleCsv("\uFEFFPágina;Cliques;Impressões;CTR;Posição\nhttps://applin.com.br/blog/a;2;1.234;12,5%;8,5");
    expect(result.errors).toEqual([]);
    expect(result.metrics).toEqual([
      {
        url: "/blog/a",
        clicks: 2,
        impressions: 1234,
        ctr: 0.125,
        position: 8.5,
      },
    ]);
  });

  it("parses English CSV exports with quoted comma-formatted numbers", () => {
    const result = parseSearchConsoleCsv('Page,Clicks,Impressions,CTR,Position\n"https://applin.com.br/blog/a/?utm=1#top","1,234","1,234.56",2%,12.5');

    expect(result.errors).toEqual([]);
    expect(result.metrics[0]).toEqual({
      url: "/blog/a",
      clicks: 1234,
      impressions: 1235,
      ctr: 0.02,
      position: 12.5,
    });
  });

  it("reports invalid numeric values with line numbers", () => {
    const result = parseSearchConsoleCsv("Página,Cliques,Impressões,CTR,Posição\n/blog/a,abc,10,2%,12");

    expect(result.metrics).toEqual([]);
    expect(result.errors).toContain("Linha 2: Cliques inválidos.");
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
