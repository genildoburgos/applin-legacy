import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import sitemap from "@/app/sitemap";
import { buildBlogHubMetadata } from "@/app/(pt)/blog/BlogRouteViews";
import { getBlogArticleOpenGraphFallback } from "@/components/blog/BlogArticleOpenGraphImage";
import { buildBlogIndexStructuredData, buildBlogPostingStructuredData } from "@/components/seo/StructuredData";
import { BLOG_ARTICLES, blogContentKeys, getBlogContentByArticleId } from "@/content/blog";
import type { BlogArticleManifest, BlogArticleTranslation } from "@/content/blog/types";
import { getBlogHubPathForI18nLanguage, getBlogLanguageNavigation } from "@/lib/seo/blog-navigation";
import type { BlogPost } from "@/lib/seo/blog";
import type { CanvasPersonaKey } from "@/hooks/useCanvasPersona";
import {
  BLOG_ARTICLE_IDS,
  BLOG_LOCALE_CONFIG,
  BLOG_LOCALES,
  blogPosts,
  buildBlogArticleMetadata,
  getBlogAlternates,
  getBlogHubAlternates,
  getBlogHreflang,
  getBlogOpenGraphLocale,
  getBlogPostByArticleId,
  getBlogPostBySlug,
  getBlogPostUrl,
  getLocalizedBlogCommercialDestination,
  getBlogStaticParams,
  getPublishedBlogPosts,
  getPublishedBlogPathByArticleId,
  getPublishedTranslations,
  getRecommendedBlogPosts,
  getRelatedBlogPosts,
  validateBlogRegistry,
} from "@/lib/seo/blog";

function makePost(overrides: Partial<BlogPost> = {}): BlogPost {
  return {
    articleId: "ats-resume-basics",
    slug: "curriculo-ats-o-que-e",
    status: "published",
    title: "Publicado",
    description: "Descricao publicada",
    excerpt: "Resumo publicado",
    category: "Curriculo ATS",
    cluster: "ats-fundamentos",
    searchIntent: "informational",
    primaryQuestion: "O que e curriculo ATS?",
    locale: "pt-BR",
    commercialTarget: "/canvas",
    recommendedOn: ["/curriculo-com-ia"],
    relatedArticleIds: [],
    publishedAt: "2026-07-23",
    updatedAt: "2026-07-24",
    reviewedAt: "2026-07-24",
    readingTime: "5 min",
    authorName: "Equipe Applin",
    heroAnswer: "Resposta rapida publicada.",
    tags: ["curriculo ATS"],
    faq: [
      {
        question: "Pergunta visivel?",
        answer: "Resposta visivel.",
      },
    ],
    ...overrides,
  };
}

function getGraph(data: unknown): Array<Record<string, unknown>> {
  return (data as { "@graph": Array<Record<string, unknown>> })["@graph"];
}

function makeManifest(overrides: Partial<BlogArticleManifest> = {}): BlogArticleManifest {
  return {
    articleId: "ats-resume-basics",
    translations: {
      "pt-BR": {
        contentLoader: async () => () => null,
        slug: "curriculo-ats-o-que-e",
        status: "published",
        title: "Publicado",
        description: "Descricao publicada",
        excerpt: "Resumo publicado",
        category: "Curriculo ATS",
        cluster: "ats-fundamentos",
        searchIntent: "informational",
        primaryQuestion: "O que e curriculo ATS?",
        editorial: {
          source: "legacy",
          priority: "A",
          primaryKeyword: "curriculo ats",
          secondaryKeywords: [],
          contentRole: "pillar",
          targetMarket: "BR",
        },
        commercialTarget: "/canvas",
        recommendedOn: ["/curriculo-com-ia"],
        relatedArticleIds: [],
        publishedAt: "2026-07-23",
        updatedAt: "2026-07-24",
        reviewedAt: "2026-07-24",
        readingTime: "5 min",
        authorName: "Equipe Applin",
        heroAnswer: "Resposta rapida publicada.",
        tags: ["curriculo ATS"],
      },
    },
    ...overrides,
  };
}

function makeManifestTranslation(): BlogArticleTranslation {
  const translation = makeManifest().translations["pt-BR"];

  if (!translation) {
    throw new Error("Missing base pt-BR manifest translation");
  }

  return translation;
}

describe("blog SEO helpers", () => {
  it("resolves only published Portuguese article paths by article id", () => {
    expect(getPublishedBlogPathByArticleId("electrician-resume")).toBe("/blog/curriculo-para-eletricista");
    expect(getPublishedBlogPathByArticleId("does-not-exist")).toBeNull();
  });

  it("keeps the real multilingual blog registry valid against localized content", () => {
    expect(validateBlogRegistry(blogPosts, blogContentKeys)).toEqual({
      valid: true,
      errors: [],
    });
    expect(validateBlogRegistry()).toEqual({
      valid: true,
      errors: [],
    });
  });

  it("derives article ids, metadata and content keys from the single article registry", () => {
    expect(BLOG_ARTICLE_IDS).toEqual(BLOG_ARTICLES.map((article) => article.articleId));
    expect(new Set(BLOG_ARTICLE_IDS).size).toBe(BLOG_ARTICLE_IDS.length);
    expect(blogPosts.every((post) => BLOG_ARTICLE_IDS.includes(post.articleId))).toBe(true);
    expect(blogContentKeys).toEqual(
      BLOG_ARTICLES.flatMap((article) =>
        Object.entries(article.translations).flatMap(([locale, translation]) =>
          translation ? [`${article.articleId}:${locale}`] : [],
        ),
      ),
    );
  });

  it("keeps the generated registry deterministic and free of eager article body imports", () => {
    expect(() => execFileSync("npm", ["run", "blog:sync", "--", "--check"], { cwd: process.cwd(), stdio: "pipe" })).not.toThrow();

    const generatedRegistry = readFileSync(path.join(process.cwd(), "src/content/blog/registry.generated.ts"), "utf8");
    const registry = readFileSync(path.join(process.cwd(), "src/content/blog/registry.ts"), "utf8");

    expect(generatedRegistry).toContain("Do not edit manually.");
    expect(generatedRegistry).toContain("./ats-resume-basics/manifest");
    expect(generatedRegistry).not.toContain("./ats-resume-basics/pt");
    expect(registry).not.toContain('from "./ats-resume-basics/pt"');
  });

  it("supports a Portuguese-only article and a later English draft without publishing either accidentally", () => {
    const ptOnly = makePost({ articleId: "gupy-resume-screening", slug: "pt-only", locale: "pt-BR" });
    const enDraft = makePost({ articleId: "gupy-resume-screening", slug: "en-draft", locale: "en-US", status: "draft" });

    expect(getPublishedBlogPosts("pt-BR", [ptOnly, enDraft]).map((post) => post.slug)).toEqual(["pt-only"]);
    expect(getPublishedBlogPosts("en-US", [ptOnly, enDraft])).toEqual([]);
    expect(getBlogStaticParams("en-US", [ptOnly, enDraft])).toEqual([]);
    expect(getBlogAlternates("gupy-resume-screening", [ptOnly, enDraft])).toEqual({
      "pt-BR": "/blog/pt-only",
      "x-default": "/blog/pt-only",
    });
  });

  it("accepts drafts without publishedAt and keeps them out of published surfaces", () => {
    const draft = makePost({ status: "draft", publishedAt: undefined, slug: "draft-sem-data" });
    const draftManifest = makeManifest({
      translations: {
        "pt-BR": {
          ...makeManifestTranslation(),
          status: "draft",
          publishedAt: undefined,
        },
      },
    });

    expect(validateBlogRegistry([draft], ["ats-resume-basics:pt-BR"], [draftManifest])).toEqual({ valid: true, errors: [] });
    expect(getPublishedBlogPosts("pt-BR", [draft])).toEqual([]);
    expect(getBlogStaticParams("pt-BR", [draft])).toEqual([]);
    expect(getRelatedBlogPosts(draft, [draft])).toEqual([]);
    expect(buildBlogArticleMetadata(draft).robots).toMatchObject({ index: false, follow: true });
  });

  it("returns only published posts for the requested locale", () => {
    const pt = makePost({ slug: "pt", locale: "pt-BR", publishedAt: "2026-07-20" });
    const en = makePost({ slug: "en", locale: "en-US", publishedAt: "2026-07-25" });
    const draft = makePost({ slug: "draft", locale: "en-US", status: "draft" });

    expect(getPublishedBlogPosts("en-US", [pt, draft, en]).map((post) => post.slug)).toEqual(["en"]);
  });

  it("builds localized static params without drafts", () => {
    expect(
      getBlogStaticParams("en-US", [
        makePost({ slug: "what-is-an-ats-resume", locale: "en-US" }),
        makePost({ articleId: "ai-resume-writing", slug: "draft-post", locale: "en-US", status: "draft" }),
      ]),
    ).toEqual([{ slug: "what-is-an-ats-resume" }]);
  });

  it("finds content and posts by articleId + locale", async () => {
    expect(getBlogPostByArticleId("ats-resume-basics", "en-US")?.slug).toBe("what-is-an-ats-resume");
    await expect(getBlogContentByArticleId("ats-resume-basics", "en-US")).resolves.toBeTypeOf("function");
    await expect(getBlogContentByArticleId("gupy-resume-screening", "en-US")).resolves.toBeUndefined();
  });

  it("finds localized slugs without cross-locale fallback", () => {
    expect(getBlogPostBySlug("pt-BR", "curriculo-ats-o-que-e")?.articleId).toBe("ats-resume-basics");
    expect(getBlogPostBySlug("en-US", "curriculo-ats-o-que-e")).toBeUndefined();
    expect(getBlogPostBySlug("es-ES", "que-es-un-curriculum-ats")?.articleId).toBe("ats-resume-basics");
  });

  it("builds canonical metadata and reciprocal hreflang only for published translations", () => {
    const post = getBlogPostBySlug("en-US", "what-is-an-ats-resume");
    expect(post).toBeDefined();

    const metadata = buildBlogArticleMetadata(post as BlogPost);
    expect(metadata.alternates).toMatchObject({
      canonical: "/en/blog/what-is-an-ats-resume",
      languages: {
        "pt-BR": "/blog/curriculo-ats-o-que-e",
        en: "/en/blog/what-is-an-ats-resume",
        es: "/es/blog/que-es-un-curriculum-ats",
        "x-default": "/blog/curriculo-ats-o-que-e",
      },
    });
    expect(metadata.openGraph).toMatchObject({ locale: "en_US", url: "/en/blog/what-is-an-ats-resume" });
  });

  it("keeps hreflang reciprocal for every published translated article", () => {
    blogPosts
      .filter((post) => post.status === "published")
      .forEach((post) => {
        const alternates = getBlogAlternates(post.articleId);

        Object.entries(alternates).forEach(([hreflang, href]) => {
          if (hreflang === "x-default") return;

          const alternatePost = blogPosts.find((candidate) => candidate.status === "published" && getBlogPostUrl(candidate) === href);
          expect(alternatePost, `${post.slug} alternate ${href}`).toBeDefined();
          expect(getBlogAlternates(alternatePost as BlogPost)).toMatchObject(alternates);
        });
      });
  });

  it("keeps the two crawled-but-not-indexed articles technically indexable", () => {
    const firstJobPost = getBlogPostBySlug("pt-BR", "curriculo-primeiro-emprego-sem-experiencia");
    const internshipPost = getBlogPostBySlug("pt-BR", "curriculo-para-estagio-como-fazer");

    expect(firstJobPost).toBeDefined();
    expect(internshipPost).toBeDefined();

    [firstJobPost, internshipPost].forEach((post) => {
      const metadata = buildBlogArticleMetadata(post as BlogPost);

      expect(post?.status).toBe("published");
      expect(metadata.alternates).toMatchObject({ canonical: getBlogPostUrl(post as BlogPost) });
      expect(metadata.robots).toMatchObject({ index: true, follow: true });
      expect(metadata.openGraph).toMatchObject({ url: getBlogPostUrl(post as BlogPost), locale: "pt_BR" });
      expect(post?.commercialTarget).toMatch(/^\/curriculo-/);
      expect(post?.searchIntent).toBe("informational");
    });
  });

  it("does not add hreflang for missing translations", () => {
    expect(getPublishedTranslations("gupy-resume-screening").map((post) => post.locale)).toEqual(["pt-BR"]);
    expect(getBlogAlternates("gupy-resume-screening")).toEqual({
      "pt-BR": "/blog/como-passar-na-gupy-dicas-curriculo",
      "x-default": "/blog/como-passar-na-gupy-dicas-curriculo",
    });
  });

  it("keeps related articles in the same locale without Portuguese fallback", () => {
    const post = getBlogPostBySlug("en-US", "what-is-an-ats-resume");
    expect(post).toBeDefined();
    expect(getRelatedBlogPosts(post as BlogPost).map((item) => item.locale)).toEqual(["en-US", "en-US"]);
    expect(getRelatedBlogPosts(post as BlogPost).map((item) => item.slug)).toEqual([
      "how-to-write-a-simple-professional-resume",
      "how-to-use-ai-to-write-a-resume",
    ]);
  });

  it("filters recommendations by context and locale", () => {
    expect(getRecommendedBlogPosts("/curriculo-com-ia", "en-US").every((post) => post.locale === "en-US")).toBe(true);
    expect(getRecommendedBlogPosts("/curriculo-ats-gupy", "en-US")).toEqual([]);
  });

  it("builds localized JSON-LD with inLanguage and matching breadcrumb labels", () => {
    const post = getBlogPostBySlug("es-ES", "que-es-un-curriculum-ats");
    expect(post).toBeDefined();
    const graph = getGraph(buildBlogPostingStructuredData(post as BlogPost));
    const webPage = graph.find((node) => node["@type"] === "WebPage");
    const article = graph.find((node) => node["@type"] === "BlogPosting");
    const breadcrumb = graph.find((node) => node["@type"] === "BreadcrumbList");

    expect(webPage).toMatchObject({ inLanguage: "es-ES", url: "https://applin.com.br/es/blog/que-es-un-curriculum-ats" });
    expect(article).toMatchObject({ inLanguage: "es-ES" });
    expect(breadcrumb).toMatchObject({
      itemListElement: expect.arrayContaining([expect.objectContaining({ name: "Inicio" })]),
    });
  });

  it("builds localized Blog structured data for hubs", () => {
    const graph = getGraph(buildBlogIndexStructuredData(getPublishedBlogPosts("en-US"), "en-US"));
    const blog = graph.find((node) => node["@type"] === "Blog");
    const collection = graph.find((node) => node["@type"] === "CollectionPage");

    expect(blog).toMatchObject({ inLanguage: "en-US", url: "https://applin.com.br/en/blog" });
    expect(collection).toMatchObject({ inLanguage: "en-US" });
  });

  it("includes localized hubs and published translations in sitemap without drafts or duplicates", () => {
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(urls).toContain("https://applin.com.br/blog");
    expect(urls).toContain("https://applin.com.br/en/blog");
    expect(urls).toContain("https://applin.com.br/es/blog");
    expect(urls).toContain("https://applin.com.br/en/blog/what-is-an-ats-resume");
    expect(urls).not.toContain("https://applin.com.br/en/blog/como-passar-na-gupy-dicas-curriculo");
    expect(new Set(urls).size).toBe(urls.length);

    const hub = entries.find((entry) => entry.url === "https://applin.com.br/en/blog");
    expect(hub?.alternates?.languages).toMatchObject({
      "pt-BR": "https://applin.com.br/blog",
      en: "https://applin.com.br/en/blog",
      es: "https://applin.com.br/es/blog",
      "x-default": "https://applin.com.br/blog",
    });
  });

  it("builds localized hub metadata", () => {
    expect(buildBlogHubMetadata("es-ES").alternates).toMatchObject({
      canonical: "/es/blog",
      languages: {
        "pt-BR": "/blog",
        en: "/en/blog",
        es: "/es/blog",
        "x-default": "/blog",
      },
    });
    expect(buildBlogHubMetadata("es-ES").openGraph).toMatchObject({ locale: "es_ES", url: "/es/blog" });
  });

  it("keeps locale configuration consistent and centralized", () => {
    expect(BLOG_LOCALES).toEqual(["pt-BR", "en-US", "es-ES"]);
    expect(BLOG_ARTICLE_IDS).toContain("ats-resume-basics");
    expect(getBlogHreflang("en-US")).toBe("en");
    expect(getBlogHreflang("es-ES")).toBe("es");
    expect(getBlogOpenGraphLocale("pt-BR")).toBe("pt_BR");
    expect(getBlogHubAlternates()).toEqual({
      "pt-BR": "/blog",
      en: "/en/blog",
      es: "/es/blog",
      "x-default": "/blog",
    });
    expect(Object.values(BLOG_LOCALE_CONFIG).map((config) => config.hubPath)).toEqual(["/blog", "/en/blog", "/es/blog"]);
  });

  it("builds header language navigation for equivalent blog translations", () => {
    expect(getBlogLanguageNavigation("/blog/curriculo-ats-o-que-e")).toMatchObject({
      currentLocale: "pt",
      targets: {
        pt: { href: "/blog/curriculo-ats-o-que-e", unavailable: false },
        en: { href: "/en/blog/what-is-an-ats-resume", unavailable: false },
        es: { href: "/es/blog/que-es-un-curriculum-ats", unavailable: false },
      },
    });
  });

  it("routes unavailable header translations to localized blog hubs", () => {
    expect(getBlogLanguageNavigation("/blog/como-passar-na-gupy-dicas-curriculo")).toMatchObject({
      currentLocale: "pt",
      targets: {
        pt: { href: "/blog/como-passar-na-gupy-dicas-curriculo", unavailable: false },
        en: { href: "/en/blog", unavailable: true },
        es: { href: "/es/blog", unavailable: true },
      },
    });
  });

  it("routes the header blog link to the current UI language hub outside blog routes", () => {
    expect(getBlogHubPathForI18nLanguage("pt")).toBe("/blog");
    expect(getBlogHubPathForI18nLanguage("en")).toBe("/en/blog");
    expect(getBlogHubPathForI18nLanguage("en-US")).toBe("/en/blog");
    expect(getBlogHubPathForI18nLanguage("es")).toBe("/es/blog");
    expect(getBlogHubPathForI18nLanguage("es-ES")).toBe("/es/blog");
    expect(getBlogHubPathForI18nLanguage(undefined)).toBe("/blog");
  });

  it("builds localized URLs", () => {
    const post = getBlogPostByArticleId("simple-professional-resume", "es-ES");
    expect(post).toBeDefined();
    expect(getBlogPostUrl(post as BlogPost)).toBe("/es/blog/como-hacer-un-curriculum-simple-y-profesional");
  });

  it("keeps commercial CTA destinations localized to existing routes", () => {
    expect(getLocalizedBlogCommercialDestination("/curriculo-com-ia", "en-US")).toBe("/canvas");
    expect(getLocalizedBlogCommercialDestination("/curriculo-com-ia", "es-ES")).toBe("/canvas");
    expect(getLocalizedBlogCommercialDestination("/curriculo-em-ingles", "en-US")).toBe("/curriculo-em-ingles");
  });

  it("keeps Open Graph fallbacks localized", () => {
    expect(getBlogArticleOpenGraphFallback("pt-BR").subtitle).toBe("Currículo com IA e Score ATS");
    expect(getBlogArticleOpenGraphFallback("en-US").subtitle).toBe("AI resume optimization and ATS score");
    expect(getBlogArticleOpenGraphFallback("es-ES").subtitle).toBe("Currículum con IA y puntuación ATS");
  });
});

describe("validateBlogRegistry", () => {
  it("detects duplicate locale + slug and duplicate articleId in the same locale", () => {
    const result = validateBlogRegistry([makePost(), makePost()], ["ats-resume-basics:pt-BR"]);

    expect(result.errors).toEqual(
      expect.arrayContaining([
        'blog post "pt-BR:curriculo-ats-o-que-e": locale + slug duplicado',
        'blog post "pt-BR:curriculo-ats-o-que-e": articleId duplicado no mesmo locale',
      ]),
    );
  });

  it("detects invalid persona keys in the blog registry", () => {
    const invalidPost = makePost({
      persona: "invalid-persona" as unknown as CanvasPersonaKey,
    });

    const result = validateBlogRegistry([invalidPost], ["ats-resume-basics:pt-BR"]);

    expect(result.errors).toEqual(
      expect.arrayContaining([
        'blog post "pt-BR:curriculo-ats-o-que-e": persona invalida (invalid-persona)',
      ]),
    );
  });

  it("detects invalid locale, invalid slug, missing content and orphan localized content", () => {
    const invalidPost = makePost({
      slug: "Slug Invalido",
      locale: "fr-FR" as BlogPost["locale"],
      title: "",
      description: "",
      heroAnswer: "",
      publishedAt: "2026-13-01",
    });

    const result = validateBlogRegistry([invalidPost], ["orphan:en-US"]);

    expect(result.errors).toEqual(
      expect.arrayContaining([
        'blog post "fr-FR:Slug Invalido": locale invalido',
        'blog post "fr-FR:Slug Invalido": slug deve usar kebab-case',
        'blog post "fr-FR:Slug Invalido": title vazio',
        'blog post "fr-FR:Slug Invalido": description vazia',
        'blog post "fr-FR:Slug Invalido": heroAnswer vazio',
        'blog post "fr-FR:Slug Invalido": publishedAt deve estar em YYYY-MM-DD',
        'blog post "fr-FR:Slug Invalido": artigo published sem conteudo registrado',
        'blog content "orphan:en-US": conteudo localizado orfao',
      ]),
    );
  });

  it("rejects a published post without publishedAt", () => {
    const result = validateBlogRegistry([makePost({ publishedAt: undefined })], ["ats-resume-basics:pt-BR"]);

    expect(result.errors).toContain('blog post "pt-BR:curriculo-ats-o-que-e": artigo published sem publishedAt');
  });

  it("detects self, duplicate and missing related articleIds", () => {
    const result = validateBlogRegistry(
      [makePost({ relatedArticleIds: ["ats-resume-basics", "missing" as BlogPost["articleId"], "missing" as BlogPost["articleId"]] })],
      ["ats-resume-basics:pt-BR"],
    );

    expect(result.errors).toEqual(
      expect.arrayContaining([
        'blog post "pt-BR:curriculo-ats-o-que-e": relatedArticleIds relaciona o artigo consigo mesmo',
        'blog post "pt-BR:curriculo-ats-o-que-e": relatedArticleIds duplicado (missing)',
        'blog post "pt-BR:curriculo-ats-o-que-e": relatedArticleId inexistente (missing)',
      ]),
    );
  });

  it("detects invalid date ordering and invalid commercial targets", () => {
    const result = validateBlogRegistry(
      [
        makePost({
          publishedAt: "2026-07-24",
          updatedAt: "2026-07-23",
          reviewedAt: "2026-07-22",
          commercialTarget: "/externo" as BlogPost["commercialTarget"],
          recommendedOn: ["/externo" as BlogPost["commercialTarget"]],
        }),
      ],
      ["ats-resume-basics:pt-BR"],
    );

    expect(result.errors).toEqual(
      expect.arrayContaining([
        'blog post "pt-BR:curriculo-ats-o-que-e": updatedAt anterior a publishedAt',
        'blog post "pt-BR:curriculo-ats-o-que-e": reviewedAt anterior a updatedAt',
        'blog post "pt-BR:curriculo-ats-o-que-e": commercialTarget invalido',
        'blog post "pt-BR:curriculo-ats-o-que-e": recommendedOn invalido (/externo)',
      ]),
    );
  });

  it("detects published translations without content loaders", () => {
    const manifest = makeManifest({
      translations: {
        "pt-BR": {
          ...makeManifestTranslation(),
          contentLoader: undefined,
        },
      },
    });

    const result = validateBlogRegistry([makePost()], [], [manifest]);

    expect(result.errors).toEqual(
      expect.arrayContaining([
        'blog manifest "ats-resume-basics:pt-BR": traducao publicada sem loader de conteudo',
        'blog post "pt-BR:curriculo-ats-o-que-e": artigo published sem conteudo registrado',
      ]),
    );
  });

  it("detects Notion and satellite traceability errors", () => {
    const manifest = makeManifest({
      translations: {
        "pt-BR": {
          ...makeManifestTranslation(),
          editorial: {
            source: "notion",
            priority: "A",
            primaryKeyword: "",
            secondaryKeywords: [],
            contentRole: "satellite",
            targetMarket: "BR",
          },
        },
      },
    });

    const result = validateBlogRegistry([makePost()], ["ats-resume-basics:pt-BR"], [manifest]);

    expect(result.errors).toEqual(
      expect.arrayContaining([
        'blog manifest "ats-resume-basics:pt-BR": artigo publicado sem palavra-chave principal',
        'blog manifest "ats-resume-basics:pt-BR": artigo source notion sem notionPageId',
        'blog manifest "ats-resume-basics:pt-BR": artigo satelite sem parentPillarId',
      ]),
    );
  });

  it("detects missing satellite parent pillars, invalid source URLs and invalid editorial dates", () => {
    const manifest = makeManifest({
      translations: {
        "pt-BR": {
          ...makeManifestTranslation(),
          editorial: {
            source: "legacy",
            priority: "A",
            primaryKeyword: "curriculo ats",
            secondaryKeywords: [],
            contentRole: "satellite",
            parentPillarId: "missing-pillar",
            targetMarket: "BR",
            serpValidatedAt: "2026-99-99",
          },
          sources: [{ title: "Fonte quebrada", url: "not-a-url" }],
        },
      },
    });

    const result = validateBlogRegistry([makePost()], ["ats-resume-basics:pt-BR"], [manifest]);

    expect(result.errors).toEqual(
      expect.arrayContaining([
        'blog manifest "ats-resume-basics:pt-BR": parentPillarId inexistente (missing-pillar)',
        'blog manifest "ats-resume-basics:pt-BR": serpValidatedAt deve estar em YYYY-MM-DD',
        'blog manifest "ats-resume-basics:pt-BR": fonte com URL invalida (not-a-url)',
      ]),
    );
  });
});
