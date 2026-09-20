import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { buildBlogHubMetadata } from "@/app/(pt)/(editorial)/blog/BlogRouteViews";
import { buildBlogArticleMetadata, getPublishedBlogPosts } from "@/lib/seo/blog";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

function expectAbsoluteMetadata(metadata: Record<string, unknown>) {
  expect(String(metadata.metadataBase)).toBe("https://applin.com.br/");
  expect(String((metadata.alternates as { canonical?: string }).canonical)).toMatch(/^https:\/\/applin\.com\.br\//);
  const openGraph = metadata.openGraph as { url?: string; images?: Array<{ url?: string }> };
  expect(openGraph.url).toMatch(/^https:\/\/applin\.com\.br\//);
  // OG images may be served from applin.com.br or the CDN (cdn.applin.com.br)
  expect(openGraph.images?.[0]?.url).toMatch(/^https:\/\/(applin\.com\.br|cdn\.applin\.com\.br)\//);
  const twitter = metadata.twitter as { images?: string[] | Array<{ url?: string }> };
  const twitterImage = twitter.images?.[0];
  expect(typeof twitterImage === "string" ? twitterImage : twitterImage?.url).toMatch(/^https:\/\/(applin\.com\.br|cdn\.applin\.com\.br)\//);
}

describe("public metadata", () => {
  it("uses absolute metadataBase, canonical, Open Graph and Twitter URLs", () => {
    const rootLayout = fs.readFileSync(path.resolve(__dirname, "../../app/AppRootLayout.tsx"), "utf8");
    expect(rootLayout).toContain('metadataBase: new URL("https://applin.com.br")');
    expect(rootLayout).toContain('url: "https://applin.com.br/"');
    expect(rootLayout).toContain('url: "https://applin.com.br/opengraph-image"');
    expectAbsoluteMetadata(buildBlogHubMetadata("pt-BR") as unknown as Record<string, unknown>);
    expectAbsoluteMetadata(buildInstitutionalMetadata("ajuda", "pt") as unknown as Record<string, unknown>);
    expectAbsoluteMetadata(buildBlogArticleMetadata(getPublishedBlogPosts()[0]) as unknown as Record<string, unknown>);
  });

  it("preserves article and topic robots policies", () => {
    const article = buildBlogArticleMetadata(getPublishedBlogPosts()[0]);
    expect(article.robots).toMatchObject({ index: true, follow: true });
  });
});
