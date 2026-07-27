import type { MetadataRoute } from "next";
import {
  BLOG_LOCALES,
  DEFAULT_BLOG_LOCALE,
  getBlogAlternates,
  getBlogHubAlternates,
  getBlogHubLastModified,
  getBlogHubPath,
  getBlogPostUrl,
  getPublishedBlogPosts,
} from "@/lib/seo/blog";
import { indexableStaticRoutes } from "@/lib/seo/indexable-routes";

const siteUrl = "https://applin.com.br";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = indexableStaticRoutes.filter((route) => route.indexable).map(({ path, priority, changeFrequency }) => ({
    url: `${siteUrl}${path}`,
    changeFrequency,
    priority,
  }));

  const blogHubRoutes = BLOG_LOCALES.map((locale) => {
    const path = getBlogHubPath(locale);
    return {
      url: `${siteUrl}${path}`,
      ...(getBlogHubLastModified(locale) ? { lastModified: getBlogHubLastModified(locale) } : {}),
      changeFrequency: "weekly" as const,
      priority: locale === DEFAULT_BLOG_LOCALE ? 0.7 : 0.55,
      alternates: {
        languages: Object.fromEntries(Object.entries(getBlogHubAlternates()).map(([alternateLocale, href]) => [alternateLocale, `${siteUrl}${href}`])),
      },
    };
  });

  const blogRoutes = BLOG_LOCALES.flatMap((locale) =>
    getPublishedBlogPosts(locale).map((post) => ({
      url: `${siteUrl}${getBlogPostUrl(post)}`,
      lastModified: post.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.65,
      alternates: {
        languages: Object.fromEntries(
          Object.entries(getBlogAlternates(post.articleId)).map(([alternateLocale, href]) => [alternateLocale, `${siteUrl}${href}`]),
        ),
      },
    })),
  );

  return [...staticRoutes, ...blogHubRoutes, ...blogRoutes];
}
