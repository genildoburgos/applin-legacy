import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BLOG_NAVIGATION } from "@/content/blog/navigation";
import { blogPostsFromRegistry } from "@/content/blog/registry";
import { BLOG_TOPICS, getBlogTopicById } from "@/content/blog/topics";
import { buildBlogArticleMetadata, getBlogArticleOgImageUrl, getBlogBreadcrumb, getBlogPostUrl, getBlogPostUrlByArticleId, getBlogTopicSlug, getBlogTopics } from "@/lib/seo/blog";
import { buildBlogPostingStructuredData } from "@/components/seo/StructuredData";
import { getSeoRedirects } from "@/lib/seo/redirects";

const published = blogPostsFromRegistry.filter((post) => post.status === "published");

function collectEditorialFiles(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const filePath = path.join(directory, entry.name);
    return entry.isDirectory() ? collectEditorialFiles(filePath) : [filePath];
  });
}

describe("blog editorial integrity", () => {
  it("validates every published slug and related article reference", () => {
    const slugs = new Map<string, string>();
    const ids = new Set(blogPostsFromRegistry.map((post) => post.articleId));

    for (const post of published) {
      expect(post.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(slugs.has(post.slug), `slug duplicado: ${post.slug}`).toBe(false);
      slugs.set(post.slug, post.articleId);
      expect(post.relatedArticleIds.every((id) => ids.has(id)), `artigo relacionado inexistente em ${post.articleId}`).toBe(true);
      expect(getBlogTopicById(post.primaryTopicId), `tópico editorial inexistente em ${post.articleId}`).toBeDefined();
    }
  });

  it("keeps the editorial taxonomy unique and resolves internal links by articleId", () => {
    const topicSlugs = new Set<string>();
    for (const topic of BLOG_TOPICS) {
      expect(topic.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(topicSlugs.has(topic.slug), `slug de tópico duplicado: ${topic.slug}`).toBe(false);
      topicSlugs.add(topic.slug);
      expect(topic.indexPolicy).toBe("noindex");
    }

    for (const post of published) {
      expect(getBlogPostUrlByArticleId(post.articleId)).toBe(getBlogPostUrl(post));
      expect(post.primaryTopicId.trim().length).toBeGreaterThan(0);
    }
    expect(getBlogPostUrlByArticleId("article-inexistente")).toBeUndefined();
  });

  it("requires redirects for registered legacy article slugs", () => {
    const currentSlugs = new Set(published.map((post) => post.slug));
    for (const redirect of getSeoRedirects().filter((item) => /^\/blog\/[^/]+$/.test(item.source))) {
      const sourceSlug = redirect.source.slice("/blog/".length);
      expect(currentSlugs.has(sourceSlug), `slug legado sem redirect efetivo: ${redirect.source}`).toBe(false);
      expect(redirect.destination).toMatch(/^\/blog\/[a-z0-9-]+$/);
    }
  });

  it("rejects topic slug collisions and validates navigation topics", () => {
    const topicLabels = new Map<string, string>();
    for (const topic of getBlogTopics()) {
      const slug = getBlogTopicSlug(topic);
      const previous = topicLabels.get(slug);
      expect(previous === undefined || previous === topic, `tópicos em colisão: ${previous} / ${topic}`).toBe(true);
      topicLabels.set(slug, topic);
    }

    const publishedTopicSlugs = new Set(published.flatMap((post) => post.tags).map(getBlogTopicSlug));
    for (const item of BLOG_NAVIGATION.flatMap((section) => section.topics)) {
      const slug = item.href.split("/").pop();
      expect(slug && publishedTopicSlugs.has(slug), `tópico órfão ou inexistente: ${item.href}`).toBe(true);
    }
    for (const post of published) {
      expect(post.tags.some((tag) => tag.trim().length > 0), `artigo sem tópico: ${post.articleId}`).toBe(true);
    }
  });

  it("keeps breadcrumb URLs identical in visual data, JSON-LD and resolved metadata", () => {
    for (const post of published) {
      const breadcrumb = getBlogBreadcrumb(post);
      const graph = buildBlogPostingStructuredData(post)["@graph"] as Array<Record<string, unknown>>;
      const structured = graph.find((node) => node["@type"] === "BreadcrumbList") as { itemListElement: Array<{ item: string }> };
      const metadata = buildBlogArticleMetadata(post);
      const canonical = new URL(String(metadata.alternates?.canonical), String(metadata.metadataBase)).toString().replace(/\/$/, "");
      expect(breadcrumb.href).toMatch(/^\/blog\/(?:topicos|#)/);
      expect(structured.itemListElement[1].item).toBe(`https://applin.com.br${breadcrumb.href}`);
      expect(canonical).toBe(`https://applin.com.br${getBlogPostUrl(post)}`);
      expect(JSON.parse(JSON.stringify(buildBlogPostingStructuredData(post)))["@graph"]).toBeTruthy();
    }
  });

  it("requires complete, valid metadata and clean UTF-8 editorial source", () => {
    for (const post of published) {
      expect(post.title.trim().length).toBeGreaterThan(10);
      expect(post.description.trim().length).toBeGreaterThan(40);
      expect(post.excerpt.trim().length).toBeGreaterThan(20);
      expect(post.heroAnswer.trim().length).toBeGreaterThan(20);
      expect(Number.isNaN(Date.parse(post.updatedAt))).toBe(false);
      expect(post.publishedAt && Date.parse(post.publishedAt)).toBeTruthy();
      expect(buildBlogArticleMetadata(post).openGraph?.title).toBe(post.title);
      expect(buildBlogArticleMetadata(post).openGraph?.description).toBe(post.description);
      expect(String(buildBlogArticleMetadata(post).openGraph?.url)).toMatch(/^https:\/\/applin\.com\.br\//);
      const twitterImage = buildBlogArticleMetadata(post).twitter?.images?.[0];
      expect(typeof twitterImage === "string" ? twitterImage : twitterImage?.url).toMatch(/^https:\/\/applin\.com\.br\//);
      expect(String(buildBlogArticleMetadata(post).alternates?.canonical)).toMatch(/^https:\/\/applin\.com\.br\//);
    }

    const postWithCover = published.find((post) => post.media?.coverHorizontal);
    expect(postWithCover).toBeDefined();
    if (postWithCover) {
      const graph = buildBlogPostingStructuredData(postWithCover)["@graph"] as Array<Record<string, unknown>>;
      const article = graph.find((node) => node["@type"] === "BlogPosting");
      expect((article?.image as { url: string }).url).toBe(getBlogArticleOgImageUrl(postWithCover));
    }

    const sourceRoot = path.resolve(__dirname, "../../content/blog");
    const files = collectEditorialFiles(sourceRoot).filter((filePath) => [".ts", ".tsx"].includes(path.extname(filePath)));
    const mojibake = /\uFFFD|Ã.|Â.|â(?:€|€™|€œ|€�)|ð./u;
    for (const filePath of files) {
      expect(fs.readFileSync(filePath, "utf8"), `mojibake em ${path.relative(sourceRoot, filePath)}`).not.toMatch(mojibake);
    }
  });
});
