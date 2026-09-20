import type { MetadataRoute } from "next";
import {
  getPublishedBlogPosts,
  getBlogPostUrl,
  getBlogAuthorUrl,
  getBlogAuthors,
  getBlogArticleOgImageUrl,
  type BlogPost,
} from "@/lib/seo/blog";
import { BLOG_HUBS } from "@/content/blog/hubs";

const siteUrl = "https://applin.com.br";
const staticRoutes = [
  "",
  "/blog",
  "/blog/politica-editorial",
  "/ajuda",
  "/termos",
  "/privacidade",
  "/reembolso",
] as const;

function resolvePostSitemapImages(post: BlogPost): string[] {
  const images: string[] = [];

  if (post.media?.coverHorizontal) {
    images.push(
      post.media.coverHorizontal.startsWith("http")
        ? post.media.coverHorizontal
        : `${siteUrl}${post.media.coverHorizontal}`
    );
  } else {
    images.push(getBlogArticleOgImageUrl(post));
  }

  if (post.media?.coverSquare) {
    images.push(
      post.media.coverSquare.startsWith("http")
        ? post.media.coverSquare
        : `${siteUrl}${post.media.coverSquare}`
    );
  }

  return images;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = staticRoutes.map((path, index) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: index <= 1 ? "weekly" : "monthly",
    priority: index === 0 ? 1 : index === 1 ? 0.9 : 0.4,
    ...(index <= 1 ? { images: [`${siteUrl}/opengraph-image`] } : {}),
  }));

  const blogPages: MetadataRoute.Sitemap = getPublishedBlogPosts().map((post) => {
    const images = resolvePostSitemapImages(post);
    return {
      url: `${siteUrl}${getBlogPostUrl(post)}`,
      ...(post.updatedAt ? { lastModified: post.updatedAt } : {}),
      changeFrequency: "monthly" as const,
      priority: 0.65,
      ...(images.length > 0 ? { images } : {}),
    };
  });

  const authorPages = getBlogAuthors().map((author) => ({
    url: `${siteUrl}${getBlogAuthorUrl(author)}`,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  const hubPages = BLOG_HUBS.map((hub) => ({
    url: `${siteUrl}${hub.path}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return pages.concat(blogPages, authorPages, hubPages);
}
