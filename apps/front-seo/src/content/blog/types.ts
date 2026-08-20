import type { ComponentType } from "react";
import type { CanvasPersonaKey } from "@/lib/seo/persona";
export {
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
} from "./config";
export type {
  BlogCluster as BlogArticleCluster,
  BlogCommercialDestination,
  BlogCommercialTarget as BlogArticleCommercialTarget,
  BlogContentRole,
  BlogEditorialPriority,
  BlogEditorialSource,
  BlogLocale as BlogArticleLocale,
  BlogSearchIntent as BlogArticleSearchIntent,
  BlogTargetMarket,
  BlogUiLocale,
} from "./config";

import type {
  BlogCluster,
  BlogCommercialTarget,
  BlogContentRole,
  BlogEditorialPriority,
  BlogEditorialSource,
  BlogLocale,
  BlogSearchIntent,
  BlogTargetMarket,
} from "./config";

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

export interface BlogArticleEditorialMetadata {
  source: BlogEditorialSource;
  notionPageId?: string;
  priority: BlogEditorialPriority;
  primaryKeyword: string;
  secondaryKeywords: readonly string[];
  contentRole: BlogContentRole;
  parentPillarId?: string;
  targetMarket: BlogTargetMarket;
  serpValidatedAt?: string;
}

export type BlogArticleContentLoader = () => Promise<ComponentType>;

export interface BlogArticleMedia {
  coverHorizontal?: string;
  coverSquare?: string;
  coverAlt?: string;
}

export interface BlogArticleBlocks {
  productBanner?: {
    enabled: boolean;
  };
  templateDownload?: {
    enabled: boolean;
  };
  productGuide?: {
    enabled: boolean;
  };
}

export interface BlogArticleTranslationBase {
  contentLoader?: BlogArticleContentLoader;
  slug: string;
  title: string;
  description: string;
  excerpt: string;
  category: string;
  cluster: BlogCluster;
  searchIntent: BlogSearchIntent;
  primaryQuestion: string;
  commercialTarget: BlogCommercialTarget;
  recommendedOn: readonly BlogCommercialTarget[];
  relatedArticleIds: readonly string[];
  updatedAt: string;
  reviewedAt?: string;
  readingTime: string;
  authorName: string;
  heroAnswer: string;
  tags: readonly string[];
  keyTakeaways?: readonly string[];
  sources?: readonly BlogArticleSource[];
  faq?: readonly BlogArticleFaqItem[];
  editorial: BlogArticleEditorialMetadata;
  media?: BlogArticleMedia;
  blocks?: BlogArticleBlocks;
  persona?: CanvasPersonaKey;
}

export interface BlogArticleDraftTranslation extends BlogArticleTranslationBase {
  status: "draft";
  publishedAt?: never;
}

export interface BlogArticlePublishedTranslation extends BlogArticleTranslationBase {
  status: "published";
  publishedAt: string;
}

export type BlogArticleTranslation = BlogArticleDraftTranslation | BlogArticlePublishedTranslation;

export interface BlogArticleManifest {
  articleId: string;
  /** Historical translations remain in manifests only to build the removal matrix. */
  translations: Partial<Record<BlogLocale | "en-US" | "es-ES", BlogArticleTranslation>>;
}

export type BlogContentKey = `${string}:${BlogLocale}`;

export function defineBlogArticle<const TArticle extends BlogArticleManifest>(article: TArticle): TArticle {
  return article;
}
