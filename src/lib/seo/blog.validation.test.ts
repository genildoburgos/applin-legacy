import { describe, expect, it } from "vitest";
import { blogPostsFromRegistry } from "@/content/blog/registry";
import { BLOG_HUBS, CLUSTER_TO_HUB } from "@/content/blog/hubs";
import { buildBlogArticleMetadata, getBlogArticleOgImageUrl, getBlogBreadcrumb, getBlogPostUrl, getBlogPostUrlByArticleId } from "@/lib/seo/blog";
import { buildBlogPostingStructuredData } from "@/components/seo/StructuredData";
import { getSeoRedirects } from "@/lib/seo/redirects";

const published = blogPostsFromRegistry.filter((post) => post.status === "published");
describe("blog editorial integrity", () => {
  it("preserves article URLs, relationships and primary topic data", () => {
    const slugs = new Set<string>();
    const ids = new Set<string>(blogPostsFromRegistry.map((post) => post.articleId));
    for (const post of published) {
      expect(slugs.has(post.slug)).toBe(false);
      slugs.add(post.slug);
      expect(post.relatedArticleIds.every((id) => ids.has(id))).toBe(true);
      expect(post.primaryTopicId.trim()).not.toBe("");
      expect(post.tags.length).toBeGreaterThan(0);
      expect(
        getBlogPostUrlByArticleId(post.articleId as Parameters<typeof getBlogPostUrlByArticleId>[0])
      ).toBe(getBlogPostUrl(post as Parameters<typeof getBlogPostUrl>[0]));
    }
    expect(
      getBlogPostUrlByArticleId("article-inexistente" as unknown as Parameters<typeof getBlogPostUrlByArticleId>[0])
    ).toBeUndefined();
  });
  it("has exactly five hubs and no article without a hub", () => {
    expect(BLOG_HUBS).toHaveLength(5); const ids = new Set(BLOG_HUBS.map((hub) => hub.id));
    for (const post of published) expect(ids.has(CLUSTER_TO_HUB[post.cluster])).toBe(true);
  });
  it("keeps visual and JSON-LD breadcrumbs on the same hub", () => {
    for (const post of published) { const breadcrumb = getBlogBreadcrumb(post); const graph = buildBlogPostingStructuredData(post)["@graph"] as Array<{ "@type"?: string; itemListElement?: Array<{ item: string }> }>; const structured = graph.find((node) => node["@type"] === "BreadcrumbList")!; expect(breadcrumb.href).toBe(`${structured.itemListElement![1].item}`.replace("https://applin.com.br", "")); expect(breadcrumb.href).toBe(BLOG_HUBS.find((hub) => hub.label === breadcrumb.label)?.path); }
  });
  it("keeps article metadata and OG image URLs canonical", () => {
    for (const post of published) { const metadata = buildBlogArticleMetadata(post); expect(String(metadata.alternates?.canonical)).toBe(`https://applin.com.br${getBlogPostUrl(post)}`); expect(metadata.robots).toMatchObject({ index: true, follow: true }); }
    const withCover = published.find((post) => post.media?.coverHorizontal); if (withCover) { const graph = buildBlogPostingStructuredData(withCover)["@graph"] as Array<{ "@type"?: string; image?: { url: string } }>; expect(graph.find((node) => node["@type"] === "BlogPosting")?.image?.url).toBe(getBlogArticleOgImageUrl(withCover)); }
  });
  it("does not conflict with public article redirects", () => { const slugs = new Set(published.map((post) => post.slug)); for (const redirect of getSeoRedirects().filter((item) => /^\/blog\/[^/]+$/.test(item.source))) expect(slugs.has(redirect.source.slice(6))).toBe(false); });
});
