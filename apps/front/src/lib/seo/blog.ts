import type { Metadata } from "next";
import type { CanvasPersonaKey } from "@/hooks/useCanvasPersona";
import { isValidPersona } from "@/hooks/useCanvasPersona";
import { BLOG_ARTICLES, blogContentKeys, blogPostsFromRegistry } from "@/content/blog/registry";
import {
  BLOG_ARTICLE_STATUSES,
  BLOG_CLUSTERS,
  BLOG_COMMERCIAL_TARGETS,
  BLOG_CONTENT_ROLES,
  BLOG_EDITORIAL_PRIORITIES,
  BLOG_EDITORIAL_SOURCES,
  BLOG_LOCALE_BASE_PATHS,
  BLOG_LOCALE_CONFIG,
  BLOG_LOCALES,
  BLOG_SEARCH_INTENTS,
  BLOG_TARGET_MARKETS,
  DEFAULT_BLOG_LOCALE,
} from "@/content/blog/config";
import type { BlogArticleManifest, BlogArticleMedia, BlogArticleBlocks } from "@/content/blog/types";
import type {
  BlogArticleStatus as BlogPostStatus,
  BlogCluster,
  BlogCommercialDestination,
  BlogCommercialTarget,
  BlogHreflang,
  BlogLocale,
  BlogSearchIntent,
} from "@/content/blog/config";

export const BLOG_ARTICLE_IDS = BLOG_ARTICLES.map((article) => article.articleId);
export type BlogArticleId = (typeof BLOG_ARTICLE_IDS)[number];
export type {
  BlogCluster,
  BlogCommercialDestination,
  BlogCommercialTarget,
  BlogHreflang,
  BlogLocale,
  BlogPostStatus,
  BlogSearchIntent,
};

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogSource {
  title: string;
  publisher?: string;
  url: string;
  accessedAt?: string;
}

export interface BlogPost {
  articleId: BlogArticleId;
  slug: string;
  status: BlogPostStatus;
  title: string;
  description: string;
  excerpt: string;
  category: string;
  cluster: BlogCluster;
  searchIntent: BlogSearchIntent;
  primaryQuestion: string;
  locale: BlogLocale;
  commercialTarget: BlogCommercialTarget;
  recommendedOn: readonly BlogCommercialTarget[];
  relatedArticleIds: readonly BlogArticleId[];
  publishedAt?: string;
  updatedAt: string;
  reviewedAt?: string;
  readingTime: string;
  authorName: string;
  heroAnswer: string;
  tags: readonly string[];
  keyTakeaways?: readonly string[];
  sources?: readonly BlogSource[];
  faq?: readonly BlogFaqItem[];
  media?: BlogArticleMedia;
  blocks?: BlogArticleBlocks;
  persona?: CanvasPersonaKey;
}

export interface BlogRegistryValidationResult {
  valid: boolean;
  errors: readonly string[];
}

export const BLOG_BASE_PATH = "/blog";
export const BLOG_CANONICAL_URL = "https://applin.com.br/blog";
export const SITE_URL = "https://applin.com.br";

const kebabCasePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

const localizedCommercialDestinations = {
  "pt-BR": {
    "/canvas": "/canvas",
    "/curriculo-com-ia": "/curriculo-com-ia",
    "/curriculo-ats-gupy": "/curriculo-ats-gupy",
    "/curriculo-programador-junior": "/curriculo-programador-junior",
    "/curriculo-para-estagio": "/curriculo-para-estagio",
    "/curriculo-primeiro-emprego": "/curriculo-primeiro-emprego",
    "/curriculo-transicao-de-carreira": "/curriculo-transicao-de-carreira",
    "/curriculo-em-ingles": "/curriculo-em-ingles",
    "/lp/template-gratis": "/lp/template-gratis",
  },
  "en-US": {
    "/canvas": "/canvas",
    "/curriculo-com-ia": "/canvas",
    "/curriculo-ats-gupy": "/canvas",
    "/curriculo-programador-junior": "/canvas",
    "/curriculo-para-estagio": "/canvas",
    "/curriculo-primeiro-emprego": "/canvas",
    "/curriculo-transicao-de-carreira": "/canvas",
    "/curriculo-em-ingles": "/curriculo-em-ingles",
    "/lp/template-gratis": "/lp/template-gratis",
  },
  "es-ES": {
    "/canvas": "/canvas",
    "/curriculo-com-ia": "/canvas",
    "/curriculo-ats-gupy": "/canvas",
    "/curriculo-programador-junior": "/canvas",
    "/curriculo-para-estagio": "/canvas",
    "/curriculo-primeiro-emprego": "/canvas",
    "/curriculo-transicao-de-carreira": "/canvas",
    "/curriculo-em-ingles": "/curriculo-em-ingles",
    "/lp/template-gratis": "/lp/template-gratis",
  },
} as const satisfies Record<BlogLocale, Record<BlogCommercialTarget, BlogCommercialDestination>>;

export const blogPosts = blogPostsFromRegistry as readonly BlogPost[];

export type BlogPostSlug = (typeof blogPosts)[number]["slug"];

export type BlogStaticParam = {
  slug: string;
};

export { BLOG_LOCALE_BASE_PATHS, BLOG_LOCALE_CONFIG, BLOG_LOCALES, DEFAULT_BLOG_LOCALE };

export const BLOG_LOCALE_HUB_LABELS = {
  "pt-BR": {
    blogName: "Blog Applin",
    home: "Início",
    allGuides: "Todos os guias",
    searchPlaceholder: "Buscar guias por tema...",
    noResults: "Nenhum guia encontrado para os filtros selecionados.",
    clearFilters: "Limpar busca e filtros",
    featured: "Destaque Editorial",
    readFull: "Ler guia completo",
    read: "Ler guia",
    related: "Leituras relacionadas",
    quickAnswer: "Resposta rápida",
    keyTakeaways: "Principais conclusões",
    sources: "Fontes",
    faq: "Perguntas frequentes",
    publishedAt: "Publicado em",
    updatedAt: "Atualizado em",
    reviewedAt: "Revisado em",
    by: "Por",
    unavailable: "Tradução indisponível",
    ctaTitle: "Quer testar seu currículo contra uma vaga real?",
    ctaDescription: "Use o Applin para gerar preview, score ATS e uma versão otimizada do currículo.",
    ctaLabel: "Analisar currículo",
    hubToolEyebrow: "Ferramenta gratuita de análise",
    hubToolTitle: "Quer testar a compatibilidade do seu currículo contra uma vaga real?",
    hubToolDescription: "O Applin extrai a estrutura do seu currículo, avalia o alinhamento de palavras-chave ATS e sugere melhorias diretas.",
    hubToolLabel: "Analisar currículo grátis",
    languageVersions: "Versões do artigo por idioma",
    clearSearchAria: "Limpar busca",
    share: "Compartilhar",
    shareText: "Confira este artigo",
    copyLink: "Copiar link",
    copied: "Copiado!",
    authorAbout: "Sobre o autor",
    authorPhotoAlt: "Foto de",
    authorRole: "Criador do Applin",
    authorBio:
      "Criou o Applin para automatizar a otimização de currículos e ajudar candidatos a estruturarem experiências reais com clareza, relevância e compatibilidade com sistemas ATS.",
    authorLinkedinAria: "LinkedIn de",
    factChecked: "Conteúdo revisado",
    factualReview: "Revisado e atualizado",
  },
  "en-US": {
    blogName: "Applin Blog",
    home: "Home",
    allGuides: "All guides",
    searchPlaceholder: "Search guides by topic...",
    noResults: "No guides found for the selected filters.",
    clearFilters: "Clear search and filters",
    featured: "Editorial Pick",
    readFull: "Read full guide",
    read: "Read guide",
    related: "Related reads",
    quickAnswer: "Quick answer",
    keyTakeaways: "Key takeaways",
    sources: "Sources",
    faq: "Frequently asked questions",
    publishedAt: "Published on",
    updatedAt: "Updated on",
    reviewedAt: "Reviewed on",
    by: "By",
    unavailable: "Translation unavailable",
    ctaTitle: "Want to test your resume against a real job?",
    ctaDescription: "Use Applin to generate a preview, ATS score and an optimized resume version.",
    ctaLabel: "Analyze resume",
    hubToolEyebrow: "Free analysis tool",
    hubToolTitle: "Want to test how well your resume matches a real job?",
    hubToolDescription: "Applin extracts your resume structure, checks ATS keyword alignment and suggests direct improvements.",
    hubToolLabel: "Analyze resume for free",
    languageVersions: "Article language versions",
    clearSearchAria: "Clear search",
    share: "Share",
    shareText: "Read this article",
    copyLink: "Copy link",
    copied: "Copied!",
    authorAbout: "About the author",
    authorPhotoAlt: "Photo of",
    authorRole: "Applin creator",
    authorBio:
      "Created Applin to automate resume optimization and help candidates describe real experience with clarity, relevance and ATS compatibility.",
    authorLinkedinAria: "LinkedIn profile for",
    factChecked: "Editorially reviewed",
    factualReview: "Reviewed and updated",
  },
  "es-ES": {
    blogName: "Blog Applin",
    home: "Inicio",
    allGuides: "Todas las guías",
    searchPlaceholder: "Buscar guías por tema...",
    noResults: "No se encontraron guías para los filtros seleccionados.",
    clearFilters: "Limpiar búsqueda y filtros",
    featured: "Selección editorial",
    readFull: "Leer guía completa",
    read: "Leer guía",
    related: "Lecturas relacionadas",
    quickAnswer: "Respuesta rápida",
    keyTakeaways: "Principales conclusiones",
    sources: "Fuentes",
    faq: "Preguntas frecuentes",
    publishedAt: "Publicado el",
    updatedAt: "Actualizado el",
    reviewedAt: "Revisado el",
    by: "Por",
    unavailable: "Traducción no disponible",
    ctaTitle: "¿Quieres probar tu currículum contra una vacante real?",
    ctaDescription: "Usa Applin para generar una vista previa, puntuación ATS y una versión optimizada de tu currículum.",
    ctaLabel: "Analizar currículum",
    hubToolEyebrow: "Herramienta gratuita de análisis",
    hubToolTitle: "¿Quieres probar la compatibilidad de tu currículum con una vacante real?",
    hubToolDescription: "Applin extrae la estructura de tu currículum, evalúa la alineación con palabras clave ATS y sugiere mejoras concretas.",
    hubToolLabel: "Analizar currículum gratis",
    languageVersions: "Versiones del artículo por idioma",
    clearSearchAria: "Limpiar búsqueda",
    share: "Compartir",
    shareText: "Lee este artículo",
    copyLink: "Copiar enlace",
    copied: "Copiado",
    authorAbout: "Sobre el autor",
    authorPhotoAlt: "Foto de",
    authorRole: "Creador de Applin",
    authorBio:
      "Creó Applin para automatizar la optimización de currículums y ayudar a candidatos a describir experiencias reales con claridad, relevancia y compatibilidad ATS.",
    authorLinkedinAria: "LinkedIn de",
    factChecked: "Contenido revisado",
    factualReview: "Revisado y actualizado",
  },
} as const satisfies Record<BlogLocale, Record<string, string>>;

export function isBlogLocale(value: string): value is BlogLocale {
  return BLOG_LOCALES.includes(value as BlogLocale);
}

export function getBlogHubPath(locale: BlogLocale): string {
  return BLOG_LOCALE_CONFIG[locale].hubPath;
}

export function getBlogRoutePrefix(locale: BlogLocale): string {
  return BLOG_LOCALE_CONFIG[locale].routePrefix;
}

export function getBlogHreflang(locale: BlogLocale): BlogHreflang {
  return BLOG_LOCALE_CONFIG[locale].hreflang;
}

export function getBlogOpenGraphLocale(locale: BlogLocale): string {
  return BLOG_LOCALE_CONFIG[locale].openGraphLocale;
}

export function getLocalizedBlogCommercialDestination(target: BlogCommercialTarget, locale: BlogLocale): BlogCommercialDestination {
  // English and Spanish acquisition pages are not published yet; route international CTAs
  // to existing flows instead of linking to Portuguese-only marketing pages by default.
  return localizedCommercialDestinations[locale][target];
}

export function getBlogHubAlternates(): Record<BlogHreflang | "x-default", string> {
  const languages = Object.fromEntries(BLOG_LOCALES.map((locale) => [getBlogHreflang(locale), getBlogHubPath(locale)])) as Record<
    BlogHreflang,
    string
  >;

  return {
    ...languages,
    "x-default": getBlogHubPath(DEFAULT_BLOG_LOCALE),
  };
}

export function getPublishedBlogPosts(locale: BlogLocale = "pt-BR", posts: readonly BlogPost[] = blogPosts): BlogPost[] {
  return [...posts]
    .filter((post) => post.locale === locale && post.status === "published")
    .sort((current, next) => (next.publishedAt ?? "").localeCompare(current.publishedAt ?? ""));
}

export function getBlogPostBySlug(locale: BlogLocale, slug: string, posts: readonly BlogPost[] = blogPosts): BlogPost | undefined {
  return posts.find((post) => post.locale === locale && post.slug === slug);
}

export function getBlogPostByArticleId(articleId: BlogArticleId, locale: BlogLocale, posts: readonly BlogPost[] = blogPosts): BlogPost | undefined {
  return posts.find((post) => post.articleId === articleId && post.locale === locale);
}

export function getPublishedBlogPathByArticleId(articleId: string, locale: BlogLocale = "pt-BR"): string | null {
  const post = blogPosts.find(
    (candidate) => candidate.articleId === articleId && candidate.locale === locale && candidate.status === "published",
  );

  return post ? getBlogPostUrl(post) : null;
}

export function getPublishedTranslations(articleId: BlogArticleId, posts: readonly BlogPost[] = blogPosts): BlogPost[] {
  return BLOG_LOCALES.map((locale) => getBlogPostByArticleId(articleId, locale, posts)).filter(
    (post): post is BlogPost => post?.status === "published",
  );
}

export function getBlogPostUrl(post: Pick<BlogPost, "locale" | "slug">): string {
  return `${getBlogHubPath(post.locale)}/${post.slug}`;
}

export function getAbsoluteBlogPostUrl(post: Pick<BlogPost, "locale" | "slug">): string {
  return `${SITE_URL}${getBlogPostUrl(post)}`;
}

export function getBlogAlternates(article: BlogArticleId | Pick<BlogPost, "articleId">, posts: readonly BlogPost[] = blogPosts): Partial<Record<BlogHreflang | "x-default", string>> {
  const articleId = typeof article === "string" ? article : article.articleId;
  const translations = getPublishedTranslations(articleId, posts);
  const languages = Object.fromEntries(translations.map((post) => [getBlogHreflang(post.locale), getBlogPostUrl(post)])) as Partial<
    Record<BlogHreflang, string>
  >;
  const defaultPost = getBlogPostByArticleId(articleId, DEFAULT_BLOG_LOCALE, posts);

  if (defaultPost?.status === "published") {
    return { ...languages, "x-default": getBlogPostUrl(defaultPost) };
  }

  return languages;
}

export function getRelatedBlogPosts(post: BlogPost, posts: readonly BlogPost[] = blogPosts): BlogPost[] {
  if (post.status !== "published") {
    return [];
  }

  return post.relatedArticleIds
    .filter((articleId, index, articleIds) => articleId !== post.articleId && articleIds.indexOf(articleId) === index)
    .map((articleId) => getBlogPostByArticleId(articleId, post.locale, posts))
    .filter((relatedPost): relatedPost is BlogPost => relatedPost?.status === "published")
    .slice(0, 3);
}

export function getRecommendedBlogPosts(
  contextPath: BlogCommercialTarget,
  locale: BlogLocale = "pt-BR",
  posts: readonly BlogPost[] = blogPosts,
): BlogPost[] {
  return getPublishedBlogPosts(locale, posts)
    .filter((post) => post.recommendedOn.includes(contextPath))
    .slice(0, 3);
}

export function getBlogArticleOgImagePath(post: Pick<BlogPost, "locale" | "slug">): string {
  return `${getBlogPostUrl(post)}/opengraph-image`;
}

export function getBlogStaticParams(locale: BlogLocale, posts: readonly BlogPost[] = blogPosts): BlogStaticParam[] {
  return getPublishedBlogPosts(locale, posts).map((post) => ({ slug: post.slug }));
}

export function getPublishedBlogPostStaticParams(posts: readonly BlogPost[] = blogPosts): BlogStaticParam[] {
  return getBlogStaticParams(DEFAULT_BLOG_LOCALE, posts);
}

export function getBlogHubLastModified(locale: BlogLocale = DEFAULT_BLOG_LOCALE, posts: readonly BlogPost[] = blogPosts): string | undefined {
  return getPublishedBlogPosts(locale, posts)
    .map((post) => post.updatedAt)
    .sort((current, next) => next.localeCompare(current))[0];
}

export function buildBlogArticleMetadata(post: BlogPost): Metadata {
  const isPublished = post.status === "published";
  const image = {
    url: isPublished ? getBlogArticleOgImagePath(post) : "/opengraph-image",
    width: 1200,
    height: 630,
    alt: `${post.title} | Blog Applin`,
  };

  return {
    metadataBase: new URL(SITE_URL),
    title: post.title,
    description: post.description,
    alternates: {
      canonical: getBlogPostUrl(post),
      languages: getBlogAlternates(post.articleId),
    },
    robots: {
      index: isPublished,
      follow: true,
      googleBot: {
        index: isPublished,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title: post.title,
      description: post.description,
      url: getBlogPostUrl(post),
      type: "article",
      siteName: "Applin",
      locale: getBlogOpenGraphLocale(post.locale),
      ...(isPublished && post.publishedAt ? { publishedTime: post.publishedAt } : {}),
      modifiedTime: post.updatedAt,
      authors: [post.authorName],
      tags: [...post.tags],
      section: post.category,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [image],
      creator: "Applin",
      site: "Applin",
    },
    creator: "Applin",
    publisher: "Applin",
  };
}

export function validateBlogRegistry(
  posts: readonly BlogPost[] = blogPosts,
  contentKeys: readonly string[] = blogContentKeys,
  articles: readonly BlogArticleManifest[] = BLOG_ARTICLES,
): BlogRegistryValidationResult {
  const errors: string[] = [];
  const articleIds = new Set<string>();
  const localeSlugs = new Set<string>();
  const localeArticleIds = new Set<string>();
  const allArticleIds = new Set(posts.map((post) => post.articleId));
  const contentKeySet = new Set(contentKeys);
  const validLocaleSet = new Set<string>(BLOG_LOCALES);
  const articleIdsFromArticles = articles.map((article) => article.articleId);
  const articleIdSet = new Set<string>(articleIdsFromArticles);
  const manifestTranslationKeys = new Set<string>();
  const manifestRegistrationKeys = new Set<string>();
  const hreflangSet = new Set<string>();
  const hubPathSet = new Set<string>();
  const openGraphLocaleSet = new Set<string>();

  articles.forEach((article) => {
    const registrationKey = article.articleId;
    if (manifestRegistrationKeys.has(registrationKey)) {
      errors.push(`blog article "${article.articleId}": manifest registrado mais de uma vez`);
    }
    manifestRegistrationKeys.add(registrationKey);

    if (articleIds.has(article.articleId)) {
      errors.push(`blog article "${article.articleId}": articleId duplicado`);
    }
    articleIds.add(article.articleId);

    if (!article.articleId || !kebabCasePattern.test(article.articleId)) {
      errors.push(`blog article "${article.articleId || "<empty>"}": articleId invalido`);
    }

    Object.entries(article.translations).forEach(([locale, translation]) => {
      const prefix = `blog manifest "${article.articleId}:${locale}"`;
      const contentKey = `${article.articleId}:${locale}`;

      if (!validLocaleSet.has(locale)) errors.push(`${prefix}: locale invalido`);
      if (!translation) return;

      if (manifestTranslationKeys.has(contentKey)) {
        errors.push(`${prefix}: manifest registrado mais de uma vez`);
      }
      manifestTranslationKeys.add(contentKey);

      if (!BLOG_ARTICLE_STATUSES.includes(translation.status)) errors.push(`${prefix}: status invalido`);
      if (!(translation.cluster in BLOG_CLUSTERS)) errors.push(`${prefix}: cluster invalido`);
      if (!BLOG_SEARCH_INTENTS.includes(translation.searchIntent)) errors.push(`${prefix}: searchIntent invalida`);

      if (translation.contentLoader && !contentKeySet.has(contentKey)) {
        errors.push(`${prefix}: loader sem traducao correspondente`);
      }

      if (translation.status === "published" && !translation.contentLoader) {
        errors.push(`${prefix}: traducao publicada sem loader de conteudo`);
      }

      if (translation.status === "published") {
        if (!translation.title.trim()) errors.push(`${prefix}: locale published sem title`);
        if (!translation.description.trim()) errors.push(`${prefix}: locale published sem description`);
        if (!translation.excerpt.trim()) errors.push(`${prefix}: locale published sem excerpt`);
        if (!translation.heroAnswer.trim()) errors.push(`${prefix}: locale published sem heroAnswer`);
      }

      if (translation.status === "published" && !translation.editorial.primaryKeyword.trim()) {
        errors.push(`${prefix}: artigo publicado sem palavra-chave principal`);
      }

      if (!BLOG_EDITORIAL_SOURCES.includes(translation.editorial.source)) errors.push(`${prefix}: editorial.source invalido`);
      if (!BLOG_EDITORIAL_PRIORITIES.includes(translation.editorial.priority)) errors.push(`${prefix}: editorial.priority invalida`);
      if (!BLOG_CONTENT_ROLES.includes(translation.editorial.contentRole)) errors.push(`${prefix}: editorial.contentRole invalido`);
      if (!BLOG_TARGET_MARKETS.includes(translation.editorial.targetMarket)) errors.push(`${prefix}: editorial.targetMarket invalido`);
      if (translation.editorial.source === "notion" && !translation.editorial.notionPageId?.trim()) {
        errors.push(`${prefix}: artigo source notion sem notionPageId`);
      }
      if (translation.editorial.contentRole === "satellite" && !translation.editorial.parentPillarId?.trim()) {
        errors.push(`${prefix}: artigo satelite sem parentPillarId`);
      }
      if (
        translation.editorial.parentPillarId &&
        (!articleIdSet.has(translation.editorial.parentPillarId) ||
          !articles.some((candidate) =>
            candidate.articleId === translation.editorial.parentPillarId &&
            Object.values(candidate.translations).some((candidateTranslation) => candidateTranslation?.status === "published"),
          ))
      ) {
        errors.push(`${prefix}: parentPillarId inexistente (${translation.editorial.parentPillarId})`);
      }
      if (translation.editorial.serpValidatedAt && !isValidDate(translation.editorial.serpValidatedAt)) {
        errors.push(`${prefix}: serpValidatedAt deve estar em YYYY-MM-DD`);
      }
      translation.sources?.forEach((source) => {
        if (!isValidUrl(source.url)) errors.push(`${prefix}: fonte com URL invalida (${source.url})`);
        if (source.accessedAt && !isValidDate(source.accessedAt)) errors.push(`${prefix}: fonte com accessedAt invalido (${source.title})`);
      });
    });
  });

  BLOG_LOCALES.forEach((locale) => {
    const config = BLOG_LOCALE_CONFIG[locale];

    if (hreflangSet.has(config.hreflang)) errors.push(`blog locale "${locale}": hreflang duplicado`);
    hreflangSet.add(config.hreflang);

    if (hubPathSet.has(config.hubPath)) errors.push(`blog locale "${locale}": hubPath duplicado`);
    hubPathSet.add(config.hubPath);

    if (openGraphLocaleSet.has(config.openGraphLocale)) errors.push(`blog locale "${locale}": openGraphLocale duplicado`);
    openGraphLocaleSet.add(config.openGraphLocale);

    if (config.hubPath !== `${config.routePrefix}/blog`) errors.push(`blog locale "${locale}": hubPath incoerente com routePrefix`);
  });

  posts.forEach((post) => {
    const prefix = `blog post "${post.locale}:${post.slug || "<empty>"}"`;
    const localeSlugKey = `${post.locale}:${post.slug}`;
    const localeArticleIdKey = `${post.locale}:${post.articleId}`;
    const contentKey = `${post.articleId}:${post.locale}`;

    if (localeSlugs.has(localeSlugKey)) errors.push(`${prefix}: locale + slug duplicado`);
    localeSlugs.add(localeSlugKey);

    if (localeArticleIds.has(localeArticleIdKey)) errors.push(`${prefix}: articleId duplicado no mesmo locale`);
    localeArticleIds.add(localeArticleIdKey);

    if (!post.articleId || !kebabCasePattern.test(post.articleId)) errors.push(`${prefix}: articleId invalido`);
    if (!articleIdSet.has(post.articleId)) errors.push(`${prefix}: articleId fora de BLOG_ARTICLE_IDS`);
    if (!validLocaleSet.has(post.locale)) errors.push(`${prefix}: locale invalido`);
    if (!kebabCasePattern.test(post.slug)) errors.push(`${prefix}: slug deve usar kebab-case`);
    if (!post.title.trim()) errors.push(`${prefix}: title vazio`);
    if (!post.description.trim()) errors.push(`${prefix}: description vazia`);
    if (!post.heroAnswer.trim()) errors.push(`${prefix}: heroAnswer vazio`);
    if (!post.cluster) errors.push(`${prefix}: cluster ausente`);
    if (!post.searchIntent) errors.push(`${prefix}: searchIntent ausente`);
    if (post.status === "published" && !post.publishedAt) {
      errors.push(`${prefix}: artigo published sem publishedAt`);
    } else if (post.publishedAt && !isValidDate(post.publishedAt)) {
      errors.push(`${prefix}: publishedAt deve estar em YYYY-MM-DD`);
    }
    if (!isValidDate(post.updatedAt)) errors.push(`${prefix}: updatedAt deve estar em YYYY-MM-DD`);
    if (post.reviewedAt && !isValidDate(post.reviewedAt)) errors.push(`${prefix}: reviewedAt deve estar em YYYY-MM-DD`);
    if (post.persona && !isValidPersona(post.persona)) {
      errors.push(`${prefix}: persona invalida (${post.persona})`);
    }
    if (post.publishedAt && isValidDate(post.publishedAt) && isValidDate(post.updatedAt) && post.updatedAt < post.publishedAt) {
      errors.push(`${prefix}: updatedAt anterior a publishedAt`);
    }
    if (post.reviewedAt && isValidDate(post.reviewedAt) && isValidDate(post.updatedAt) && post.reviewedAt < post.updatedAt) {
      errors.push(`${prefix}: reviewedAt anterior a updatedAt`);
    }
    if (!BLOG_COMMERCIAL_TARGETS.includes(post.commercialTarget)) errors.push(`${prefix}: commercialTarget invalido`);

    post.recommendedOn.forEach((path) => {
      if (!BLOG_COMMERCIAL_TARGETS.includes(path)) errors.push(`${prefix}: recommendedOn invalido (${path})`);
    });

    const relatedArticleIds = new Set<string>();
    post.relatedArticleIds.forEach((relatedArticleId) => {
      if (relatedArticleId === post.articleId) errors.push(`${prefix}: relatedArticleIds relaciona o artigo consigo mesmo`);
      if (relatedArticleIds.has(relatedArticleId)) errors.push(`${prefix}: relatedArticleIds duplicado (${relatedArticleId})`);
      if (!allArticleIds.has(relatedArticleId)) errors.push(`${prefix}: relatedArticleId inexistente (${relatedArticleId})`);
      relatedArticleIds.add(relatedArticleId);
    });

    if (post.status === "published" && !contentKeySet.has(contentKey)) {
      errors.push(`${prefix}: artigo published sem conteudo registrado`);
    }
    if (post.status === "published" && (!post.cluster || !post.searchIntent)) {
      errors.push(`${prefix}: artigo published sem cluster ou intencao definida`);
    }

    if (validLocaleSet.has(post.locale)) {
      const url = getBlogPostUrl(post);
      if (!url.endsWith(`/${post.slug}`) || !url.startsWith(getBlogHubPath(post.locale))) {
        errors.push(`${prefix}: canonical e URL incoerentes`);
      }
    }

    Object.entries(getBlogAlternates(post.articleId, posts)).forEach(([alternateLocale, href]) => {
      if (alternateLocale === "x-default") return;
      const alternatePost = posts.find((candidate) => getBlogHreflang(candidate.locale) === alternateLocale && getBlogPostUrl(candidate) === href);
      if (!alternatePost || alternatePost.status !== "published") {
        errors.push(`${prefix}: alternate aponta para draft ou traducao inexistente (${alternateLocale})`);
      }
    });
  });

  contentKeys.forEach((contentKey) => {
    const [articleId, locale] = contentKey.split(":");
    if (!articleId || !locale || !validLocaleSet.has(locale) || !posts.some((post) => post.articleId === articleId && post.locale === locale)) {
      errors.push(`blog content "${contentKey}": conteudo localizado orfao`);
    }
  });

  manifestTranslationKeys.forEach((contentKey) => {
    const [articleId, locale] = contentKey.split(":");
    const article = articles.find((candidate) => candidate.articleId === articleId);
    const translation = article?.translations[locale as BlogLocale];
    if (translation?.contentLoader && !contentKeys.includes(contentKey)) {
      errors.push(`blog content "${contentKey}": loader sem chave registrada`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}

function isValidDate(value: string): boolean {
  if (!isoDatePattern.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
