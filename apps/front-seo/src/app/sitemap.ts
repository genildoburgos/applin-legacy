import type { MetadataRoute } from "next";
import { getPublishedBlogPosts, getBlogPostUrl, getBlogHubLastModified } from "@/lib/seo/blog";
import { indexableStaticRoutes } from "@/lib/seo/indexable-routes";
const siteUrl = "https://applin.com.br";
export default function sitemap(): MetadataRoute.Sitemap { return [...indexableStaticRoutes.filter((route) => route.indexable).map(({ path, priority, changeFrequency }) => ({ url: `${siteUrl}${path}`, priority, changeFrequency })), { url: `${siteUrl}/blog`, ...(getBlogHubLastModified("pt-BR") ? { lastModified: getBlogHubLastModified("pt-BR") } : {}), changeFrequency: "weekly" as const, priority: 0.7 }, ...getPublishedBlogPosts("pt-BR").map((post) => ({ url: `${siteUrl}${getBlogPostUrl(post)}`, lastModified: post.updatedAt, changeFrequency: "monthly" as const, priority: 0.65 }))]; }
