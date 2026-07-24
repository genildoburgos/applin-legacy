import { describe, expect, it } from "vitest";
import { buildBlogPostingStructuredData } from "@/components/seo/StructuredData";
import { blogContentSlugs } from "@/content/blog";
import type { BlogPost } from "@/lib/seo/blog";
import {
  blogPosts,
  buildBlogArticleMetadata,
  getBlogHubLastModified,
  getPublishedBlogPostStaticParams,
  getPublishedBlogPosts,
  getRecommendedBlogPosts,
  getRelatedBlogPosts,
  validateBlogRegistry,
} from "@/lib/seo/blog";

function makePost(overrides: Partial<BlogPost> = {}): BlogPost {
  return {
    slug: "curriculo-ats-o-que-e",
    status: "published",
    title: "Publicado",
    description: "Descrição publicada",
    excerpt: "Resumo publicado",
    category: "Currículo ATS",
    cluster: "ats-fundamentos",
    searchIntent: "informational",
    primaryQuestion: "O que é currículo ATS?",
    locale: "pt-BR",
    commercialTarget: "/canvas",
    recommendedOn: ["/curriculo-com-ia"],
    relatedSlugs: [],
    publishedAt: "2026-07-23",
    updatedAt: "2026-07-24",
    reviewedAt: "2026-07-24",
    readingTime: "5 min",
    authorName: "Equipe Applin",
    heroAnswer: "Resposta rápida publicada.",
    tags: ["currículo ATS"],
    faq: [
      {
        question: "Pergunta visível?",
        answer: "Resposta visível.",
      },
    ],
    ...overrides,
  };
}

function getGraphTypes(data: unknown): string[] {
  const graph = (data as { "@graph": Array<Record<string, unknown>> })["@graph"];
  return graph.map((node) => String(node["@type"]));
}

describe("blog SEO helpers", () => {
  it("keeps the real blog registry valid against registered content", () => {
    expect(validateBlogRegistry(blogPosts, blogContentSlugs)).toEqual({
      valid: true,
      errors: [],
    });
  });

  it("returns only published posts sorted by publishedAt desc", () => {
    const older = makePost({ slug: "artigo-antigo", publishedAt: "2026-07-20", updatedAt: "2026-07-20" });
    const newer = makePost({ slug: "artigo-novo", publishedAt: "2026-07-25", updatedAt: "2026-07-25" });
    const draft = makePost({ slug: "rascunho", status: "draft" });

    expect(getPublishedBlogPosts([older, draft, newer]).map((post) => post.slug)).toEqual(["artigo-novo", "artigo-antigo"]);
  });

  it("keeps draft posts out of static params", () => {
    expect(getPublishedBlogPostStaticParams([makePost(), makePost({ slug: "draft-post", status: "draft" })])).toEqual([
      { slug: "curriculo-ats-o-que-e" },
    ]);
  });

  it("does not relate an article to itself, drafts or missing slugs", () => {
    const related = makePost({ slug: "artigo-relacionado", relatedSlugs: [] });
    const draft = makePost({ slug: "rascunho", status: "draft" });
    const post = makePost({ relatedSlugs: ["curriculo-ats-o-que-e", "rascunho", "missing", "artigo-relacionado"] });

    expect(getRelatedBlogPosts("curriculo-ats-o-que-e", [post, draft, related]).map((item) => item.slug)).toEqual([
      "artigo-relacionado",
    ]);
  });

  it("filters contextual recommendations by contextPath without generic fallback", () => {
    const recommended = makePost({ slug: "recomendado", recommendedOn: ["/curriculo-ats-gupy"] });
    const unrelated = makePost({ slug: "nao-relacionado", recommendedOn: ["/curriculo-com-ia"] });
    const draft = makePost({ slug: "draft-recomendado", status: "draft", recommendedOn: ["/curriculo-ats-gupy"] });

    expect(getRecommendedBlogPosts("/curriculo-ats-gupy", [unrelated, draft, recommended]).map((post) => post.slug)).toEqual([
      "recomendado",
    ]);
    expect(getRecommendedBlogPosts("/curriculo-para-estagio", [unrelated, draft, recommended])).toEqual([]);
  });

  it("builds noindex metadata for drafts and canonical article metadata for published posts", () => {
    const draftMetadata = buildBlogArticleMetadata(makePost({ status: "draft" }));
    const publishedMetadata = buildBlogArticleMetadata(makePost());

    expect(draftMetadata.robots).toMatchObject({ index: false, follow: true });
    expect(publishedMetadata.alternates).toMatchObject({ canonical: "/blog/curriculo-ats-o-que-e" });
    expect(publishedMetadata.openGraph).toMatchObject({ type: "article", locale: "pt_BR", section: "Currículo ATS" });
  });

  it("builds WebPage and BlogPosting graph with linked entities", () => {
    const structuredData = buildBlogPostingStructuredData(makePost());
    const graph = (structuredData as { "@graph": Array<Record<string, unknown>> })["@graph"];
    const webPage = graph.find((node) => node["@type"] === "WebPage");
    const article = graph.find((node) => node["@type"] === "BlogPosting");

    expect(getGraphTypes(structuredData)).toEqual(expect.arrayContaining(["Organization", "WebSite", "Blog", "WebPage", "BreadcrumbList", "BlogPosting", "FAQPage"]));
    expect(webPage).toMatchObject({ mainEntity: { "@id": "https://applin.com.br/blog/curriculo-ats-o-que-e#article" } });
    expect(article).toMatchObject({ mainEntityOfPage: { "@id": "https://applin.com.br/blog/curriculo-ats-o-que-e#webpage" } });
  });

  it("omits FAQPage and citation when FAQ and sources are absent", () => {
    const structuredData = buildBlogPostingStructuredData(makePost({ faq: undefined, sources: undefined }));
    const graph = (structuredData as { "@graph": Array<Record<string, unknown>> })["@graph"];
    const article = graph.find((node) => node["@type"] === "BlogPosting");

    expect(getGraphTypes(structuredData)).not.toContain("FAQPage");
    expect(article).not.toHaveProperty("citation");
  });

  it("adds citation only when sources are present", () => {
    const structuredData = buildBlogPostingStructuredData(
      makePost({ sources: [{ title: "Fonte real", publisher: "Publicador", url: "https://example.com" }] }),
    );
    const article = (structuredData as { "@graph": Array<Record<string, unknown>> })["@graph"].find(
      (node) => node["@type"] === "BlogPosting",
    );

    expect(article).toMatchObject({ citation: [{ name: "Fonte real", url: "https://example.com" }] });
  });

  it("calculates blog hub lastModified from published posts only", () => {
    expect(
      getBlogHubLastModified([
        makePost({ slug: "antigo", updatedAt: "2026-07-20" }),
        makePost({ slug: "draft-novo", status: "draft", updatedAt: "2026-07-30" }),
        makePost({ slug: "novo", updatedAt: "2026-07-25" }),
      ]),
    ).toBe("2026-07-25");
    expect(getBlogHubLastModified([makePost({ status: "draft" })])).toBeUndefined();
  });
});

describe("validateBlogRegistry", () => {
  it("detects duplicate slugs", () => {
    expect(validateBlogRegistry([makePost(), makePost()], ["curriculo-ats-o-que-e"]).errors).toContain(
      'blog post "curriculo-ats-o-que-e": slug duplicado',
    );
  });

  it("detects invalid slug, empty required text and invalid dates", () => {
    const result = validateBlogRegistry(
      [makePost({ slug: "Slug Inválido", title: "", description: "", heroAnswer: "", publishedAt: "2026-13-01" })],
      ["Slug Inválido"],
    );

    expect(result.errors).toEqual(
      expect.arrayContaining([
        'blog post "Slug Inválido": slug deve usar kebab-case',
        'blog post "Slug Inválido": title vazio',
        'blog post "Slug Inválido": description vazia',
        'blog post "Slug Inválido": heroAnswer vazio',
        'blog post "Slug Inválido": publishedAt deve estar em YYYY-MM-DD',
      ]),
    );
  });

  it("detects invalid reviewedAt format and missing editorial governance on published posts", () => {
    const invalidPost = {
      ...makePost({ reviewedAt: "2026/07/24" }),
      cluster: undefined,
      searchIntent: undefined,
    } as unknown as BlogPost;

    const result = validateBlogRegistry([invalidPost], ["curriculo-ats-o-que-e"]);

    expect(result.errors).toEqual(
      expect.arrayContaining([
        'blog post "curriculo-ats-o-que-e": reviewedAt deve estar em YYYY-MM-DD',
        'blog post "curriculo-ats-o-que-e": cluster ausente',
        'blog post "curriculo-ats-o-que-e": searchIntent ausente',
        'blog post "curriculo-ats-o-que-e": artigo published sem cluster ou intencao definida',
      ]),
    );
  });

  it("detects invalid date ordering", () => {
    const result = validateBlogRegistry([makePost({ publishedAt: "2026-07-24", updatedAt: "2026-07-23", reviewedAt: "2026-07-22" })], [
      "curriculo-ats-o-que-e",
    ]);

    expect(result.errors).toEqual(
      expect.arrayContaining([
        'blog post "curriculo-ats-o-que-e": updatedAt anterior a publishedAt',
        'blog post "curriculo-ats-o-que-e": reviewedAt anterior a updatedAt',
      ]),
    );
  });

  it("detects self, duplicate and missing relations", () => {
    const result = validateBlogRegistry([makePost({ relatedSlugs: ["curriculo-ats-o-que-e", "missing", "missing"] })], [
      "curriculo-ats-o-que-e",
    ]);

    expect(result.errors).toEqual(
      expect.arrayContaining([
        'blog post "curriculo-ats-o-que-e": relatedSlugs relaciona o artigo consigo mesmo',
        'blog post "curriculo-ats-o-que-e": relatedSlugs duplicado (missing)',
        'blog post "curriculo-ats-o-que-e": relatedSlug inexistente (missing)',
      ]),
    );
  });

  it("detects invalid commercialTarget and recommendedOn", () => {
    const result = validateBlogRegistry(
      [makePost({ commercialTarget: "/externo" as unknown as BlogPost["commercialTarget"], recommendedOn: ["/externo" as unknown as BlogPost["commercialTarget"]] })],
      ["curriculo-ats-o-que-e"],
    );

    expect(result.errors).toEqual(
      expect.arrayContaining([
        'blog post "curriculo-ats-o-que-e": commercialTarget invalido',
        'blog post "curriculo-ats-o-que-e": recommendedOn invalido (/externo)',
      ]),
    );
  });

  it("detects missing and orphan content", () => {
    const result = validateBlogRegistry([makePost({ slug: "artigo-sem-conteudo" })], ["conteudo-orfao"]);

    expect(result.errors).toEqual(
      expect.arrayContaining([
        'blog post "artigo-sem-conteudo": artigo published sem conteudo registrado',
        'blog content "conteudo-orfao": conteudo registrado sem artigo correspondente',
      ]),
    );
  });

  it("allows draft posts with registered content", () => {
    const result = validateBlogRegistry([makePost({ status: "draft" })], ["curriculo-ats-o-que-e"]);

    expect(result.valid).toBe(true);
  });
});
