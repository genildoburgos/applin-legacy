import { BLOG_ARTICLES, blogContentKeys } from "@/content/blog";
import { BLOG_LOCALE_BASE_PATHS } from "@/content/blog/config";
import type { BlogArticleStatus } from "@/content/blog/config";
import type {
  BlogArticleCluster,
  BlogContentKey,
  BlogArticleLocale,
  BlogArticleSearchIntent,
  BlogContentRole,
  BlogEditorialPriority,
  BlogTargetMarket,
} from "@/content/blog/types";

export interface AdminBlogPostRow {
  articleId: string;
  locale: BlogArticleLocale;
  slug: string;
  url: string;
  title: string;
  status: BlogArticleStatus;
  cluster: BlogArticleCluster;
  searchIntent: BlogArticleSearchIntent;
  priority: BlogEditorialPriority;
  contentRole: BlogContentRole;
  parentPillarId?: string;
  targetMarket: BlogTargetMarket;
  primaryKeyword: string;
  secondaryKeywords: readonly string[];
  publishedAt?: string;
  updatedAt: string;
  reviewedAt?: string;
  sourceCount: number;
  faqCount: number;
  relatedCount: number;
  translationCount: number;
  hasContent: boolean;
  manifestPath: string;
  githubUrl?: string;
  commercialTarget: string;
  translations: readonly BlogArticleLocale[];
  relatedArticleIds: readonly string[];
}

function buildBlogUrl(locale: BlogArticleLocale, slug: string): string {
  return `${BLOG_LOCALE_BASE_PATHS[locale]}/${slug}`;
}

function buildManifestPath(articleId: string): string {
  return `apps/front/src/content/blog/${articleId}/manifest.ts`;
}

function buildGithubUrl(manifestPath: string): string | undefined {
  const repo = process.env.NEXT_PUBLIC_GITHUB_REPOSITORY_URL;
  if (!repo) return undefined;
  return `${repo.replace(/\/$/, "")}/blob/main/${manifestPath}`;
}

export function getAdminBlogCatalog(): AdminBlogPostRow[] {
  return BLOG_ARTICLES.flatMap((article) => {
    const translations = Object.keys(article.translations) as BlogArticleLocale[];
    return Object.entries(article.translations).flatMap(([localeValue, translation]) => {
      if (!translation) return [];

      const locale = localeValue as BlogArticleLocale;
      const manifestPath = buildManifestPath(article.articleId);
      const contentKey = `${article.articleId}:${locale}` as BlogContentKey;

      return [
        {
          articleId: article.articleId,
          locale,
          slug: translation.slug,
          url: buildBlogUrl(locale, translation.slug),
          title: translation.title,
          status: translation.status,
          cluster: translation.cluster,
          searchIntent: translation.searchIntent,
          priority: translation.editorial.priority,
          contentRole: translation.editorial.contentRole,
          parentPillarId: translation.editorial.parentPillarId,
          targetMarket: translation.editorial.targetMarket,
          primaryKeyword: translation.editorial.primaryKeyword,
          secondaryKeywords: translation.editorial.secondaryKeywords,
          publishedAt: translation.publishedAt,
          updatedAt: translation.updatedAt,
          reviewedAt: translation.reviewedAt,
          sourceCount: translation.sources?.length ?? 0,
          faqCount: translation.faq?.length ?? 0,
          relatedCount: translation.relatedArticleIds.length,
          translationCount: translations.length,
          hasContent: blogContentKeys.includes(contentKey),
          manifestPath,
          githubUrl: buildGithubUrl(manifestPath),
          commercialTarget: translation.commercialTarget,
          translations,
          relatedArticleIds: translation.relatedArticleIds,
        } satisfies AdminBlogPostRow,
      ];
    });
  }).sort((left, right) => {
    if (left.status !== right.status) return left.status === "published" ? -1 : 1;
    if (left.priority !== right.priority) return left.priority.localeCompare(right.priority);
    return left.title.localeCompare(right.title, "pt-BR");
  });
}
