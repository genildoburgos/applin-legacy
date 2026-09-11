import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { BLOG_HUBS, CLUSTER_TO_HUB } from "@/content/blog/hubs";
import { blogPostsFromRegistry } from "@/content/blog/registry";
import { buildBlogEditorialHubMetadata, buildBlogHubStructuredData, getBlogHubPosts } from "@/app/(pt)/(editorial)/blog/HubRouteViews";

describe("indexable blog hubs", () => {
  it("has exactly five generated routes, indexable metadata and sitemap entries", () => {
    expect(BLOG_HUBS).toHaveLength(5);
    const root = path.resolve(__dirname, "../../app/(pt)/(editorial)/blog");
    expect(BLOG_HUBS.filter((hub) => fs.existsSync(path.join(root, hub.id, "page.tsx")))).toHaveLength(5);
    for (const hub of BLOG_HUBS) expect(buildBlogEditorialHubMetadata(hub.id).robots).toMatchObject({ index: true, follow: true });
    const urls = sitemap().map((entry) => String(entry.url));
    expect(BLOG_HUBS.every((hub) => urls.includes(`https://applin.com.br${hub.path}`))).toBe(true);
    expect(urls.some((url) => url.includes("/blog/topicos/"))).toBe(false);
  });

  it("covers every published cluster and keeps tags non-navigational", () => {
    const ids = new Set(BLOG_HUBS.map((hub) => hub.id));
    for (const post of blogPostsFromRegistry.filter((post) => post.status === "published")) expect(ids.has(CLUSTER_TO_HUB[post.cluster])).toBe(true);
    const tagsSource = fs.readFileSync(path.resolve(__dirname, "../../components/blog/BlogTopicTags.tsx"), "utf8");
    expect(tagsSource).not.toContain("<Link");
    expect(tagsSource).not.toContain("/blog/topicos/");
  });

  it("configures visible hub FAQs in the structured data", () => {
    for (const hub of BLOG_HUBS) {
      expect(hub.clusters.length).toBeGreaterThan(0);
      const graph = buildBlogHubStructuredData(hub.id, getBlogHubPosts(hub.id))["@graph"] as Array<{ "@type"?: string; mainEntity?: unknown[] }>;
      expect(graph.find((node) => node["@type"] === "CollectionPage")).toBeTruthy();
      expect(graph.find((node) => node["@type"] === "FAQPage")?.mainEntity?.length).toBeGreaterThan(hub.clusters.flatMap((cluster) => cluster.questions).length);
    }
  });
});
