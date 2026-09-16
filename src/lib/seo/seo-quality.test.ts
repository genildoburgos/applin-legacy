import { describe, it, expect } from "vitest";
import { blogPostsFromRegistry } from "@/content/blog/registry";
import { buildBlogPostingStructuredData } from "@/components/seo/StructuredData";
import { buildBlogArticleMetadata } from "@/lib/seo/blog";

describe("Advanced SEO Editorial Quality & Schema Guards", () => {
  const publishedPosts = blogPostsFromRegistry.filter((p) => p.status === "published");

  it("ensures all published articles have optimal SEO titles (anti-truncation)", () => {
    for (const post of publishedPosts) {
      expect(
        post.title.length,
        `Article '${post.slug}' title is too short (${post.title.length} chars). SEO titles should be descriptive.`
      ).toBeGreaterThanOrEqual(15);

      expect(
        post.title.length,
        `Article '${post.slug}' title is too long (${post.title.length} chars). Tending to truncate in SERP.`
      ).toBeLessThanOrEqual(90);
    }
  });

  it("ensures all published articles have valid meta descriptions (SERP compliance)", () => {
    for (const post of publishedPosts) {
      expect(
        post.description.length,
        `Article '${post.slug}' description is too short (${post.description.length} chars).`
      ).toBeGreaterThanOrEqual(50);

      expect(
        post.description.length,
        `Article '${post.slug}' description is too long (${post.description.length} chars).`
      ).toBeLessThanOrEqual(220);
    }
  });

  it("validates complete Schema.org JSON-LD structure for rich snippets", () => {
    for (const post of publishedPosts) {
      const data = buildBlogPostingStructuredData(post);
      expect(data["@context"]).toBe("https://schema.org");
      expect(data["@graph"]).toBeDefined();

      const graph = data["@graph"] as Array<{ "@type"?: string; headline?: string; author?: unknown; publisher?: unknown }>;
      const blogPosting = graph.find((node) => node["@type"] === "BlogPosting");
      expect(blogPosting).toBeDefined();
      expect(blogPosting?.headline).toBe(post.title);
      expect(blogPosting?.author).toBeDefined();
      expect(blogPosting?.publisher).toBeDefined();

      const breadcrumbList = graph.find((node) => node["@type"] === "BreadcrumbList");
      expect(breadcrumbList).toBeDefined();
    }
  });

  it("validates metadata Open Graph canonical properties", () => {
    for (const post of publishedPosts) {
      const metadata = buildBlogArticleMetadata(post);
      expect(metadata.title).toBeDefined();
      expect(metadata.description).toBeDefined();
      expect(metadata.openGraph).toBeDefined();
      expect(metadata.twitter).toBeDefined();
    }
  });
});
