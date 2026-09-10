import type { Metadata } from "next";
import { BLOG_ARTICLES, blogPostsFromRegistry } from "@/content/blog/registry";
import { BLOG_LOCALE_CONFIG } from "@/content/blog/config";
import { BLOG_NAVIGATION } from "@/content/blog/navigation";
import { BLOG_TOPICS, getBlogTopicById, getBlogTopicBySlug, getBlogTopicUrlById } from "@/content/blog/topics";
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
  primaryTopicId: string;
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
export const BLOG_SITE_URL = SITE_URL;

const blogPosts = blogPostsFromRegistry as readonly BlogPost[];
export const BLOG_TOPIC_INDEXING_ENABLED = false;
export const MIN_INDEXABLE_TOPIC_ARTICLES = 3;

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
    ctaTitle: "Quer testar seu currículo contra uma vaga real?",
    ctaDescription: "Escolha o serviço da Applin mais adequado para preparar seu currículo.",
    ctaLabel: "Conhecer os serviços",
    hubToolEyebrow: "Ferramenta gratuita de análise",
    hubToolTitle: "Quer testar a compatibilidade do seu currículo contra uma vaga real?",
    hubToolDescription: "Conheça os serviços da Applin para organizar seu currículo e preparar sua candidatura.",
    hubToolLabel: "Conhecer os serviços",
    clearSearchAria: "Limpar busca",
    share: "Compartilhar",
    shareText: "Confira este artigo",
    copyLink: "Copiar link",
    copied: "Link copiado",
    authorAbout: "Sobre o autor",
    authorPhotoAlt: "Foto de",
    authorRole: "Criador do Applin",
    authorBio:
      "Criou o Applin para automatizar a otimização de currículos e ajudar candidatos a estruturarem experiências reais com clareza, relevância e compatibilidade com sistemas ATS.",
    authorLinkedinAria: "LinkedIn de",
    factChecked: "Conteúdo revisado",
    factualReview: "Revisado e atualizado",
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

export function getBlogPostByArticleId(articleId: string, locale: BlogLocale, posts: readonly BlogPost[] = blogPosts): BlogPost | undefined {
  return posts.find((post) => post.articleId === articleId && post.locale === locale);
}

export function getBlogPostUrlByArticleId(articleId: string, locale: BlogLocale = "pt-BR", posts: readonly BlogPost[] = blogPosts): string | undefined {
  const post = getBlogPostByArticleId(articleId, locale, posts);
  return post ? getBlogPostUrl(post) : undefined;
}

export function getBlogPostUrl(post: Pick<BlogPost, "locale" | "slug">): string {
  return `${getBlogHubPath(post.locale)}/${post.slug}`;
}

export function getAbsoluteBlogPostUrl(post: Pick<BlogPost, "locale" | "slug">): string {
  return `${SITE_URL}${getBlogPostUrl(post)}`;
}

export function getBlogAuthorSlug(authorName: string): string {
  return authorName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getBlogAuthorUrl(authorName: string): string {
  return `${getBlogHubPath("pt-BR")}/autor/${getBlogAuthorSlug(authorName)}`;
}

export function getBlogTopicSlug(topic: string): string {
  return getBlogAuthorSlug(topic);
}

export function getBlogTopicUrl(topic: string): string {
  const editorialTopic = getBlogTopicBySlug(getBlogTopicSlug(topic));
  return `${getBlogHubPath("pt-BR")}/topicos/${editorialTopic?.slug ?? getBlogTopicSlug(topic)}`;
}

const _CATEGORY_TO_TOPIC: Record<string, string> = {
  "Currículo ATS": "currículo ATS",
  "Formatação e legibilidade": "currículo PDF ATS",
  "Formatação & Modelos": "modelo de currículo",
  "Palavras-chave": "palavras-chave para currículo",
  "Otimização & IA": "IA currículo",
  "Gupy & Plataformas": "Gupy",
  "Profissionais 50+": "currículo profissional",
  "Retorno ao mercado": "retorno ao mercado",
};

const CLUSTER_TO_SECTION: Record<BlogCluster, string> = {
  "ats-fundamentos": "curriculo",
  "formatacao-legibilidade": "curriculo",
  "palavras-chave": "curriculo",
  "plataformas-recrutamento": "emprego",
  carreira: "carreira",
  "profissoes-oficios": "profissoes",
  "profissionais-50-plus": "mercado-de-trabalho",
  "experiencia-informal-autonomo": "mercado-de-trabalho",
  "retorno-mercado": "mercado-de-trabalho",
};

const CATEGORY_TO_TOPIC_ID: Record<string, string> = {
  "Curr\u00edculo ATS": "curriculo-ats",
  "Formata\u00e7\u00e3o e legibilidade": "curriculo-pdf-ats",
  "Formata\u00e7\u00e3o & Modelos": "modelo-de-curriculo",
  "Palavras-chave": "palavras-chave-para-curriculo",
  "Otimiza\u00e7\u00e3o & IA": "ia-curriculo",
  "Gupy & Plataformas": "gupy",
  "Profissionais 50+": "curriculo-profissional",
  "Retorno ao mercado": "retorno-ao-mercado",
};

export function getBlogBreadcrumbHref(category: string, cluster: BlogCluster, tags: readonly string[] = [], primaryTopicId?: string): string {
  const primaryTopic = (primaryTopicId ? getBlogTopicById(primaryTopicId) : undefined)
    ?? getBlogTopicById(CATEGORY_TO_TOPIC_ID[category] ?? "");
  const topic = primaryTopic ?? tags.map((tag) => getBlogTopicBySlug(getBlogTopicSlug(tag))).find(Boolean);
  const fallbackTag = tags.find((tag) => tag.trim().length > 0);
  return topic ? getBlogTopicUrlById(topic.id) : fallbackTag ? getBlogTopicUrl(fallbackTag) : `/blog#${CLUSTER_TO_SECTION[cluster]}`;
}

export function getBlogBreadcrumb(post: Pick<BlogPost, "category" | "cluster" | "tags" | "primaryTopicId">): { label: string; href: string } {
  return {
    label: post.category,
    href: getBlogBreadcrumbHref(post.category, post.cluster, post.tags, post.primaryTopicId),
  };
}

export function getBlogEditorialTopics() {
  return BLOG_TOPICS;
}

export function getBlogAuthors(locale: BlogLocale = "pt-BR", posts: readonly BlogPost[] = blogPosts): string[] {
  return [...new Set(getPublishedBlogPosts(locale, posts).map((post) => post.authorName))].sort();
}

export function getBlogTopics(locale: BlogLocale = "pt-BR", posts: readonly BlogPost[] = blogPosts): string[] {
  return [...new Set(getPublishedBlogPosts(locale, posts).flatMap((post) => post.tags))].sort((a, b) => a.localeCompare(b, locale));
}

/**
 * Topics promoted as permanent editorial hubs. Long-tail article tags remain
 * available for discovery, but are not automatically promoted to indexable hubs.
 */
export function getIndexableBlogTopics(locale: BlogLocale = "pt-BR", posts: readonly BlogPost[] = blogPosts): string[] {
  if (!BLOG_TOPIC_INDEXING_ENABLED) {
    return [];
  }

  const configuredIds = new Set(BLOG_NAVIGATION.flatMap((section) => section.topics).map((topic) => topic.topicId));

  return getBlogTopics(locale, posts).filter((topic) => {
    const editorialTopic = getBlogTopicBySlug(getBlogTopicSlug(topic));
    if (!editorialTopic || !configuredIds.has(editorialTopic.id)) {
      return false;
    }

    return getBlogPostsByTopic(getBlogTopicSlug(topic), locale, posts).length >= MIN_INDEXABLE_TOPIC_ARTICLES;
  });
}

export function isIndexableBlogTopic(topicSlug: string, locale: BlogLocale = "pt-BR", posts: readonly BlogPost[] = blogPosts): boolean {
  return getIndexableBlogTopics(locale, posts).some((topic) => getBlogTopicSlug(topic) === topicSlug);
}

export function getBlogPostsByAuthor(authorSlug: string, locale: BlogLocale = "pt-BR", posts: readonly BlogPost[] = blogPosts): BlogPost[] {
  return getPublishedBlogPosts(locale, posts).filter((post) => getBlogAuthorSlug(post.authorName) === authorSlug);
}

export function getBlogPostsByTopic(topicSlug: string, locale: BlogLocale = "pt-BR", posts: readonly BlogPost[] = blogPosts): BlogPost[] {
  const editorialTopic = getBlogTopicBySlug(topicSlug);
  return getPublishedBlogPosts(locale, posts).filter((post) =>
    (editorialTopic && post.primaryTopicId === editorialTopic.id) ||
    post.tags.some((tag) => getBlogTopicSlug(tag) === topicSlug),
  );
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

export function getBlogArticleOgImageUrl(post: Pick<BlogPost, "locale" | "slug" | "media">): string {
  return `${SITE_URL}${post.media?.coverHorizontal ?? `${getBlogPostUrl(post)}/opengraph-image`}`;
}

export function getBlogStaticParams(locale: BlogLocale, posts: readonly BlogPost[] = blogPosts): BlogStaticParam[] {
  return getPublishedBlogPosts(locale, posts).map((post) => ({ slug: post.slug }));
}

export function buildBlogArticleMetadata(post: BlogPost): Metadata {
  const isPublished = post.status === "published";
  const image = {
    url: isPublished ? getBlogArticleOgImageUrl(post) : `${SITE_URL}/opengraph-image`,
    width: 1200,
    height: 630,
    alt: `${post.title} | Blog Applin`,
  };

  return {
    metadataBase: new URL(SITE_URL),
    title: post.title,
    description: post.description,
    alternates: {
      canonical: getAbsoluteBlogPostUrl(post),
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
      url: getAbsoluteBlogPostUrl(post),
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
