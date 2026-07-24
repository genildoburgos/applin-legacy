import type { ComponentType } from "react";

export type BlogArticleStatus = "draft" | "published";
export type BlogArticleLocale = "pt-BR" | "en-US" | "es-ES";
export type BlogArticleSearchIntent = "informational" | "commercial-investigation";
export type BlogArticleCluster =
  | "ats-fundamentos"
  | "formatacao-legibilidade"
  | "palavras-chave"
  | "plataformas-recrutamento"
  | "carreira";
export type BlogArticleCommercialTarget =
  | "/canvas"
  | "/curriculo-com-ia"
  | "/curriculo-ats-gupy"
  | "/curriculo-programador-junior"
  | "/curriculo-para-estagio"
  | "/curriculo-primeiro-emprego"
  | "/curriculo-transicao-de-carreira"
  | "/curriculo-em-ingles"
  | "/lp/template-gratis";

export interface BlogArticleFaqItem {
  question: string;
  answer: string;
}

export interface BlogArticleSource {
  title: string;
  publisher?: string;
  url: string;
  accessedAt?: string;
}

export interface BlogArticleTranslation {
  content: ComponentType;
  slug: string;
  status: BlogArticleStatus;
  title: string;
  description: string;
  excerpt: string;
  category: string;
  cluster: BlogArticleCluster;
  searchIntent: BlogArticleSearchIntent;
  primaryQuestion: string;
  commercialTarget: BlogArticleCommercialTarget;
  recommendedOn: readonly BlogArticleCommercialTarget[];
  relatedArticleIds: readonly string[];
  publishedAt: string;
  updatedAt: string;
  reviewedAt?: string;
  readingTime: string;
  authorName: string;
  heroAnswer: string;
  tags: readonly string[];
  keyTakeaways?: readonly string[];
  sources?: readonly BlogArticleSource[];
  faq?: readonly BlogArticleFaqItem[];
}

export interface BlogArticleManifest {
  articleId: string;
  translations: Partial<Record<BlogArticleLocale, BlogArticleTranslation>>;
}

export type BlogContentKey = `${string}:${BlogArticleLocale}`;

export function defineBlogArticle<const TArticle extends BlogArticleManifest>(article: TArticle): TArticle {
  return article;
}
