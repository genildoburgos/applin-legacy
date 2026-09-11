import type { ComponentType } from "react";
export type {
  BlogLocale as BlogArticleLocale,
} from "./config";

import type {
  BlogCluster,
  BlogCommercialTarget,
  BlogContentRole,
  BlogContentType,
  BlogEditorialPriority,
  BlogEditorialSource,
  BlogLocale,
  BlogSearchIntent,
  BlogTargetMarket,
} from "./config";

interface BlogArticleFaqItem {
  question: string;
  answer: string;
}

export interface BlogArticleSource {
  title: string;
  publisher?: string;
  url: string;
  accessedAt?: string;
}

interface BlogArticleEditorialMetadata {
  source: BlogEditorialSource;
  priority: BlogEditorialPriority;
  primaryKeyword: string;
  secondaryKeywords: readonly string[];
  contentRole: BlogContentRole;
  parentPillarId?: string;
  targetMarket: BlogTargetMarket;
  serpValidatedAt?: string;
}

type BlogArticleContentLoader = () => Promise<ComponentType>;

export interface BlogArticleMedia {
  coverHorizontal?: string;
  coverSquare?: string;
  coverAlt?: string;
}

interface BlogArticleTranslationBase {
  contentLoader?: BlogArticleContentLoader;
  slug: string;
  primaryTopicId: string;
  title: string;
  type?: BlogContentType;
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
  persona?: string;
}

export interface BlogArticleDraftTranslation extends BlogArticleTranslationBase {
  status: "draft";
  publishedAt?: never;
}

interface BlogArticlePublishedTranslation extends BlogArticleTranslationBase {
  status: "published";
  publishedAt: string;
}

export type BlogArticleTranslation = BlogArticleDraftTranslation | BlogArticlePublishedTranslation;

export interface BlogArticleManifest {
  articleId: string;
  translations: Record<BlogLocale, BlogArticleTranslation>;
}


export function defineBlogArticle<const TArticle extends BlogArticleManifest>(article: TArticle): TArticle {
  return article;
}
