import type { MetadataRoute } from "next";
import { getPublishedBlogPosts, getBlogPostUrl } from "@/lib/seo/blog";
const siteUrl = "https://applin.com.br";
const staticRoutes = ["", "/blog", "/ajuda", "/termos", "/privacidade", "/reembolso"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = staticRoutes.map((path, index) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: index <= 1 ? "weekly" : "monthly",
    priority: index === 0 ? 1 : index === 1 ? 0.9 : 0.4,
  }));
  return pages.concat(getPublishedBlogPosts().slice(0, 995).map((post) => ({
    url: `${siteUrl}${getBlogPostUrl(post)}`,
    ...(post.updatedAt ? { lastModified: post.updatedAt } : {}),
    changeFrequency: "monthly" as const,
    priority: 0.65,
  })));
}
