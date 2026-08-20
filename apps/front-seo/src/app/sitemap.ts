import type { MetadataRoute } from "next";
import { getPublishedBlogPosts, getBlogPostUrl } from "@/lib/seo/blog";
const siteUrl = "https://applin.com.br";
const staticRoutes = ["", "/ajuda", "/termos", "/privacidade", "/reembolso"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = staticRoutes.map((path, index) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: index === 0 ? "weekly" : "monthly",
    priority: index === 0 ? 1 : 0.4,
  }));
  return pages.concat(getPublishedBlogPosts().slice(0, 995).map((post) => ({
    url: `${siteUrl}${getBlogPostUrl(post)}`,
    ...(post.updatedAt ? { lastModified: post.updatedAt } : {}),
    changeFrequency: "monthly" as const,
    priority: 0.65,
  })));
}
