import { BLOG_HUBS } from "./hubs";
import { blogPostsFromRegistry } from "./registry";

export interface BlogNavigationItem {
  articleId: string;
  label: string;
  href: string;
}

export interface BlogNavigationSection {
  label: string;
  href: string;
  topics: readonly BlogNavigationItem[];
}

export const BLOG_NAVIGATION: readonly BlogNavigationSection[] = BLOG_HUBS.map((hub) => ({
  label: hub.label,
  href: hub.path,
  topics: hub.shortcutArticleIds.map((articleId) => ({
    articleId,
    label: blogPostsFromRegistry.find((post) => post.articleId === articleId)?.title ?? "Artigo recomendado",
    href: `/blog/${articleId}`,
  })),
}));
