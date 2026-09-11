import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { blogPostsFromRegistry } from "@/content/blog/registry";
import { BLOG_HUBS, CLUSTER_TO_HUB } from "@/content/blog/hubs";
import { getBlogCategoryHref, getBlogSectionHref } from "@/lib/editorial/homeData";
import { getBlogBreadcrumb } from "@/lib/seo/blog";
import { buildBlogPostingStructuredData } from "@/components/seo/StructuredData";

describe("editorial article integration", () => {
  it("retains editorial elements and removes product blocks", () => {
    const source = fs.readFileSync(path.resolve(__dirname, "BlogArticleLayout.tsx"), "utf8");
    expect(source).toContain("BlogBreadcrumb"); expect(source).toContain("RelatedBlogPosts"); expect(source).toContain("BlogAuthorCard"); expect(source).not.toMatch(/BlogArticleCta|BlogArticleBlocks|BlogProductBanner|BlogProductGuide/);
  });
  it("uses the cluster hub in all article breadcrumbs", () => {
    for (const post of blogPostsFromRegistry.filter((post) => post.status === "published")) { const hub = BLOG_HUBS.find((candidate) => candidate.id === CLUSTER_TO_HUB[post.cluster])!; expect(getBlogSectionHref(post.cluster)).toBe(hub.path); expect(getBlogCategoryHref(post.category, post.cluster)).toBe(hub.path); expect(getBlogBreadcrumb(post).href).toBe(hub.path); }
  });
  it("aligns structured and visual breadcrumbs", () => {
    const post = blogPostsFromRegistry.find((candidate) => candidate.status === "published")!; const graph = buildBlogPostingStructuredData(post)["@graph"] as Array<{ "@type"?: string; itemListElement?: Array<{ item: string; name: string }> }>; const item = graph.find((node) => node["@type"] === "BreadcrumbList")!.itemListElement![1]; expect(item.item).toBe(`https://applin.com.br${getBlogBreadcrumb(post).href}`); expect(item.name).toBe(getBlogBreadcrumb(post).label);
  });
  it("renders all five hub routes from the shared blog surface", () => {
    const page = fs.readFileSync(path.resolve(__dirname, "../../app/(pt)/(editorial)/blog/page.tsx"), "utf8"); expect(page).toContain("sectionOrder"); expect(BLOG_HUBS).toHaveLength(5);
  });
});
