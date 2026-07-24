import type { ComponentType } from "react";
import { articleManifest as aiResumeWritingManifest } from "./ai-resume-writing/manifest";
import { articleManifest as atsResumeBasicsManifest } from "./ats-resume-basics/manifest";
import { articleManifest as careerChangeResumeManifest } from "./career-change-resume/manifest";
import { articleManifest as englishResumeManifest } from "./english-resume/manifest";
import { articleManifest as firstJobResumeManifest } from "./first-job-resume/manifest";
import { articleManifest as gupyResumeScreeningManifest } from "./gupy-resume-screening/manifest";
import { articleManifest as internshipResumeManifest } from "./internship-resume/manifest";
import { articleManifest as juniorDeveloperResumeManifest } from "./junior-developer-resume/manifest";
import { articleManifest as simpleProfessionalResumeManifest } from "./simple-professional-resume/manifest";
import type { BlogArticleLocale, BlogArticleManifest, BlogArticleTranslation, BlogContentKey } from "./types";

export const BLOG_ARTICLES = [
  atsResumeBasicsManifest,
  simpleProfessionalResumeManifest,
  gupyResumeScreeningManifest,
  aiResumeWritingManifest,
  juniorDeveloperResumeManifest,
  internshipResumeManifest,
  careerChangeResumeManifest,
  englishResumeManifest,
  firstJobResumeManifest,
] as const satisfies readonly BlogArticleManifest[];

export type BlogRegistryArticleId = (typeof BLOG_ARTICLES)[number]["articleId"];

export type BlogRegistryPost = Omit<BlogArticleTranslation, "content"> & {
  articleId: BlogRegistryArticleId;
  locale: BlogArticleLocale;
};

function getArticleTranslations(article: (typeof BLOG_ARTICLES)[number]): BlogRegistryPost[] {
  return Object.entries(article.translations).flatMap(([locale, translation]) => {
    if (!translation) {
      return [];
    }

    return [
      {
        articleId: article.articleId,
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
      } satisfies BlogRegistryPost,
    ];
  });
}

export const blogPostsFromRegistry = BLOG_ARTICLES.flatMap((article) => getArticleTranslations(article));

export const blogContentKeys = BLOG_ARTICLES.flatMap((article) =>
  Object.entries(article.translations).flatMap(([locale, translation]) =>
    translation ? ([`${article.articleId}:${locale}`] as BlogContentKey[]) : [],
  ),
);

export function getBlogContentByArticleId(articleId: string, locale: BlogArticleLocale): ComponentType | undefined {
  const article = BLOG_ARTICLES.find((candidate) => candidate.articleId === articleId);
  const translations = article?.translations as Partial<Record<BlogArticleLocale, BlogArticleTranslation>> | undefined;
  return translations?.[locale]?.content;
}
