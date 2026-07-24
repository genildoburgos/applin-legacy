import type { MetadataRoute } from "next";
import { getBlogHubLastModified, getPublishedBlogPosts } from "@/lib/seo/blog";

const siteUrl = "https://applin.com.br";

type SitemapRoute = {
  path: string;
  priority: number;
};

function getStaticChangeFrequency(path: string): "weekly" | "monthly" {
  return path === "/" || path.startsWith("/curriculo") || path === "/blog" ? "weekly" : "monthly";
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
  { path: "/blog", priority: 0.7 },
  { path: "/ajuda", priority: 0.45 },
  { path: "/privacidade", priority: 0.25 },
  { path: "/termos", priority: 0.25 },
  { path: "/reembolso", priority: 0.35 },
] satisfies readonly SitemapRoute[];

export default function sitemap(): MetadataRoute.Sitemap {
  const blogHubLastModified = getBlogHubLastModified();
  const staticRoutes = routes.map(({ path, priority }) => ({
    url: `${siteUrl}${path}`,
    ...(path === "/blog" && blogHubLastModified ? { lastModified: blogHubLastModified } : {}),
    changeFrequency: getStaticChangeFrequency(path),
    priority,
  }));

  const blogRoutes = getPublishedBlogPosts().map((post) => ({
    url: `${siteUrl}/blog/${post.slug}`,
    lastModified: post.updatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.65,
  }));

  return [...staticRoutes, ...blogRoutes];
}
