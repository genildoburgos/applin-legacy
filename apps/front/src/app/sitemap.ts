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
import {
  findInstitutionalRouteByPath,
  getInstitutionalRouteAlternates,
  INSTITUTIONAL_ROUTE_MAP,
  type InstitutionalRouteId,
} from "@/lib/seo/institutional-routes";

const siteUrl = "https://applin.com.br";

export default function sitemap(): MetadataRoute.Sitemap {
  // Institutional static routes across PT, EN, and ES
  const institutionalEntries: MetadataRoute.Sitemap = [];

  for (const [id, mapping] of Object.entries(INSTITUTIONAL_ROUTE_MAP)) {
    const routeId = id as InstitutionalRouteId;
    const ptStatic = indexableStaticRoutes.find((r) => r.path === mapping.pt);
    const priority = ptStatic?.priority ?? 0.7;
    const changeFrequency = ptStatic?.changeFrequency ?? "weekly";
    const alternatesMap = getInstitutionalRouteAlternates(routeId);

    const languagesObj = Object.fromEntries(
      Object.entries(alternatesMap).map(([localeKey, href]) => [localeKey, `${siteUrl}${href}`])
    );

    // PT entry
    institutionalEntries.push({
      url: `${siteUrl}${mapping.pt}`,
      changeFrequency,
      priority,
      alternates: { languages: languagesObj },
    });

    // EN entry
    institutionalEntries.push({
      url: `${siteUrl}${mapping.en}`,
      changeFrequency,
      priority: Math.max(0.3, priority - 0.1),
      alternates: { languages: languagesObj },
    });

    // ES entry
    institutionalEntries.push({
      url: `${siteUrl}${mapping.es}`,
      changeFrequency,
      priority: Math.max(0.3, priority - 0.1),
      alternates: { languages: languagesObj },
    });
  }

  // Non-institutional static routes (e.g. /lp/template-gratis, /privacidade, /termos, /reembolso)
  const remainingStaticRoutes = indexableStaticRoutes
    .filter((route) => route.indexable && !findInstitutionalRouteByPath(route.path))
    .map(({ path, priority, changeFrequency }) => ({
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

  return [...institutionalEntries, ...remainingStaticRoutes, ...blogHubRoutes, ...blogRoutes];
}
