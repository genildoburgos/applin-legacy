import type { ComponentType } from "react";
import { BLOG_ARTICLES } from "./registry.generated";
import type { BlogArticleLocale, BlogArticleManifest, BlogArticleTranslation, BlogContentKey } from "./types";

export { BLOG_ARTICLES } from "./registry.generated";

export type BlogRegistryArticleId = (typeof BLOG_ARTICLES)[number]["articleId"];

export type BlogRegistryPost = Omit<BlogArticleTranslation, "contentLoader" | "editorial"> & {
  articleId: BlogRegistryArticleId;
  locale: BlogArticleLocale;
};

function getArticleTranslations(article: BlogArticleManifest): BlogRegistryPost[] {
  return Object.entries(article.translations).flatMap(([locale, translation]) => {
    if (locale !== "pt-BR") {
      return [];
    }
    if (!translation) {
      return [];
    }

    return [
      {
        articleId: article.articleId as BlogRegistryArticleId,
        locale: locale as BlogArticleLocale,
        slug: translation.slug,
        status: translation.status,
        title: translation.title,
        description: translation.description,
        excerpt: translation.excerpt,
        category: translation.category,
        cluster: translation.cluster,
        searchIntent: translation.searchIntent,
        primaryQuestion: translation.primaryQuestion,
        commercialTarget: translation.commercialTarget,
        recommendedOn: translation.recommendedOn,
        relatedArticleIds: translation.relatedArticleIds,
        publishedAt: translation.publishedAt,
        updatedAt: translation.updatedAt,
        reviewedAt: translation.reviewedAt,
        readingTime: translation.readingTime,
        authorName: translation.authorName,
        heroAnswer: translation.heroAnswer,
        tags: translation.tags,
        keyTakeaways: translation.keyTakeaways,
        sources: translation.sources,
        faq: translation.faq,
        media: translation.media,
        persona: translation.persona,
      } satisfies BlogRegistryPost,
    ];
  });
}

export const blogPostsFromRegistry = BLOG_ARTICLES.flatMap((article) => getArticleTranslations(article));

export const blogContentKeys = BLOG_ARTICLES.flatMap((article) =>
  Object.entries(article.translations).flatMap(([locale, translation]) =>
    translation?.contentLoader ? ([`${article.articleId}:${locale}`] as BlogContentKey[]) : [],
  ),
);

export async function getBlogContentByArticleId(articleId: string, locale: BlogArticleLocale): Promise<ComponentType | undefined> {
  const article = BLOG_ARTICLES.find((candidate) => candidate.articleId === articleId);
  const translations = article?.translations as Partial<Record<BlogArticleLocale, BlogArticleTranslation>> | undefined;
  return translations?.[locale]?.contentLoader?.();
}
