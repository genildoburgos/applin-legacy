import fs from "node:fs";
import path from "node:path";
import { blogPostsFromRegistry } from "@/content/blog/registry";
import { getBlogCategoryHref, getBlogSectionHref } from "@/lib/editorial/homeData";
import { getBlogTopicSlug } from "@/lib/seo/blog";
import { buildBlogPostingStructuredData } from "@/components/seo/StructuredData";

describe("editorial article integration", () => {
  it("retains editorial elements and removes product blocks", () => {
    const source = fs.readFileSync(path.resolve(__dirname, "BlogArticleLayout.tsx"), "utf8");
    expect(source).toContain("blog-layout");
    expect(source).toContain("BlogBreadcrumb");
    expect(source).toContain("RelatedBlogPosts");
    expect(source).toContain("BlogAuthorCard");
    expect(source).not.toMatch(/BlogArticleCta|BlogArticleBlocks|BlogProductBanner|BlogProductGuide/);
    const layout = fs.readFileSync(path.resolve(__dirname, "../../app/(pt)/(editorial)/layout.tsx"), "utf8");
    expect(layout).toContain("RootHeader");
    expect(layout).toContain("Footer");
    expect(layout).not.toContain("EditorialHeader");
    expect(layout).not.toContain("EditorialFooter");
  });

  it("generates blog breadcrumbs for every published article without root-hash links", () => {
    const source = fs.readFileSync(path.resolve(__dirname, "BlogBreadcrumb.tsx"), "utf8");
    expect(source).toContain('href="/blog"');
    expect(source).not.toContain('href="/"');

    const published = blogPostsFromRegistry.filter((post) => post.status === "published");
    for (const post of published) {
      const href = getBlogSectionHref(post.cluster);
      expect(href).toMatch(/^\/blog#[a-z-]+$/);
      expect(href).not.toMatch(/^\/#/);
    }

    const gupy = published.find((post) => post.articleId === "gupy-resume-screening");
    const profession = published.find((post) => post.articleId === "cashier-resume");
    const curriculum = published.find((post) => post.articleId === "pdf-vs-word-resume");
    expect(gupy && getBlogSectionHref(gupy.cluster)).toBe("/blog#emprego");
    expect(profession && getBlogSectionHref(profession.cluster)).toBe("/blog#profissoes");
    expect(curriculum && getBlogSectionHref(curriculum.cluster)).toBe("/blog#curriculo");
    expect(curriculum && getBlogCategoryHref(curriculum.category, curriculum.cluster)).toBe("/blog/topicos/curriculo-pdf-ats");
    expect(gupy && getBlogCategoryHref(gupy.category, gupy.cluster)).toBe("/blog/topicos/gupy");
    expect(profession && getBlogCategoryHref(profession.category, profession.cluster, profession.tags)).toBe("/blog/topicos/curriculo-operador-de-caixa");
  });

  it("resolves every published article breadcrumb to a generated topic page", () => {
    const published = blogPostsFromRegistry.filter((post) => post.status === "published");
    const generatedTopicSlugs = new Set(
      published.flatMap((post) => post.tags).map(getBlogTopicSlug),
    );

    for (const post of published) {
      const href = getBlogCategoryHref(post.category, post.cluster, post.tags);
      const topicSlug = href.split("/").pop();
      expect(href).toMatch(/^\/blog\/topicos\/[a-z0-9-]+$/);
      expect(topicSlug && generatedTopicSlugs.has(topicSlug)).toBe(true);
    }
  });

  it("keeps the structured breadcrumb aligned with the visual breadcrumb", () => {
    const post = blogPostsFromRegistry.find((candidate) => candidate.articleId === "cashier-resume");
    expect(post).toBeDefined();
    if (!post) return;

    const graph = buildBlogPostingStructuredData(post)["@graph"] as Array<Record<string, unknown>>;
    const breadcrumb = graph.find((node) => node["@type"] === "BreadcrumbList") as { itemListElement: Array<Record<string, unknown>> };
    expect(breadcrumb.itemListElement[0]).toMatchObject({ name: "Blog Applin", item: "https://applin.com.br/blog" });
    expect(breadcrumb.itemListElement[1]).toMatchObject({ name: post.category, item: "https://applin.com.br/blog/topicos/curriculo-operador-de-caixa" });
  });

  it("uses section anchors that are rendered by the blog hub", () => {
    const page = fs.readFileSync(path.resolve(__dirname, "../../app/(pt)/(editorial)/blog/page.tsx"), "utf8");
    const sectionOrder = page.match(/const sectionOrder = \[([\s\S]*?)\];/)?.[1] ?? "";
    const sectionIds = [...sectionOrder.matchAll(/\"([^\"]+)\"/g)].map((match) => match[1]);
    for (const section of ["curriculo", "carreira", "emprego", "profissoes", "mercado-de-trabalho"]) {
      expect(sectionIds).toContain(section);
    }
  });
});
