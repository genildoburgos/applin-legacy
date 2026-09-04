import type { Metadata } from "next";
import { BLOG_ARTICLES, blogPostsFromRegistry } from "@/content/blog/registry";
import { BLOG_LOCALE_CONFIG } from "@/content/blog/config";
import type { BlogArticleMedia } from "@/content/blog/types";
import type {
  BlogArticleStatus as BlogPostStatus,
  BlogCluster,
  BlogCommercialTarget,
  BlogLocale,
  BlogSearchIntent,
} from "@/content/blog/config";

type BlogArticleId = (typeof BLOG_ARTICLES)[number]["articleId"];
export type {
  BlogCommercialTarget,
  BlogLocale,
};

interface BlogFaqItem {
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
  persona?: string;
}

const SITE_URL = "https://applin.com.br";

const blogPosts = blogPostsFromRegistry as readonly BlogPost[];

export type BlogPostSlug = (typeof blogPosts)[number]["slug"];

export type BlogStaticParam = {
  slug: string;
};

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
} as const;

export function getBlogHubPath(locale: BlogLocale): string {
  return BLOG_LOCALE_CONFIG[locale].hubPath;
}

export function getBlogOpenGraphLocale(locale: BlogLocale): string {
  return BLOG_LOCALE_CONFIG[locale].openGraphLocale;
}

export function getPublishedBlogPosts(locale: BlogLocale = "pt-BR", posts: readonly BlogPost[] = blogPosts): BlogPost[] {
  return [...posts]
    .filter((post) => post.locale === locale && post.status === "published")
    .sort((current, next) => (next.publishedAt ?? "").localeCompare(current.publishedAt ?? ""));
}

export function getBlogPostBySlug(locale: BlogLocale, slug: string, posts: readonly BlogPost[] = blogPosts): BlogPost | undefined {
  return posts.find((post) => post.locale === locale && post.slug === slug);
}

function getBlogPostByArticleId(articleId: BlogArticleId, locale: BlogLocale, posts: readonly BlogPost[] = blogPosts): BlogPost | undefined {
  return posts.find((post) => post.articleId === articleId && post.locale === locale);
}

export function getBlogPostUrl(post: Pick<BlogPost, "locale" | "slug">): string {
  return `${getBlogHubPath(post.locale)}/${post.slug}`;
}

export function getAbsoluteBlogPostUrl(post: Pick<BlogPost, "locale" | "slug">): string {
  return `${SITE_URL}${getBlogPostUrl(post)}`;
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

function getBlogArticleOgImagePath(post: Pick<BlogPost, "locale" | "slug">): string {
  return `${getBlogPostUrl(post)}/opengraph-image`;
}

export function getBlogStaticParams(locale: BlogLocale, posts: readonly BlogPost[] = blogPosts): BlogStaticParam[] {
  return getPublishedBlogPosts(locale, posts).map((post) => ({ slug: post.slug }));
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
