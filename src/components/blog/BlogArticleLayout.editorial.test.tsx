import fs from "node:fs";
import path from "node:path";
import { blogPostsFromRegistry } from "@/content/blog/registry";
import { getBlogSectionHref } from "@/lib/editorial/homeData";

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
