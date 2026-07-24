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

const siteUrl = "https://applin.com.br";

type SitemapRoute = {
  path: string;
  priority: number;
};

function getStaticChangeFrequency(path: string): "weekly" | "monthly" {
  return path === "/" || path.startsWith("/curriculo") || path === getBlogHubPath(DEFAULT_BLOG_LOCALE) ? "weekly" : "monthly";
}

const routes = [
  { path: "/", priority: 1 },
  { path: "/curriculo-com-ia", priority: 0.95 },
  { path: "/curriculo-ats-gupy", priority: 0.85 },
  { path: "/curriculo-programador-junior", priority: 0.85 },
  { path: "/curriculo-para-estagio", priority: 0.85 },
  { path: "/curriculo-primeiro-emprego", priority: 0.8 },
  { path: "/curriculo-transicao-de-carreira", priority: 0.8 },
  { path: "/curriculo-em-ingles", priority: 0.8 },
  { path: "/lp/template-gratis", priority: 0.65 },
  { path: "/ajuda", priority: 0.45 },
  { path: "/privacidade", priority: 0.25 },
  { path: "/termos", priority: 0.25 },
  { path: "/reembolso", priority: 0.35 },
] satisfies readonly SitemapRoute[];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = routes.map(({ path, priority }) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: getStaticChangeFrequency(path),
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
