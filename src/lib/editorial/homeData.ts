import type { BlogRegistryPost } from "@/content/blog/registry";
import type { BlogCluster } from "@/content/blog/config";
import { CLUSTER_TO_HUB, getBlogHubForCluster } from "@/content/blog/hubs";

export interface HomeEditorialData {
  featured: BlogRegistryPost | null;
  secondary: BlogRegistryPost[];
  recent: BlogRegistryPost[];
  byTheme: Record<string, BlogRegistryPost[]>;
  editorPicks: BlogRegistryPost[];
}

export const CLUSTER_TO_HUB_MAP = CLUSTER_TO_HUB;

export function getBlogSectionHref(cluster: BlogCluster): string {
  return getBlogHubForCluster(cluster).path;
}

export function getBlogCategoryHref(_category: string, cluster: BlogCluster): string {
  return getBlogHubForCluster(cluster).path;
}

interface EditorialSelectionFields {
  editorial?: { priority?: string };
  contentRole?: string;
}

export function buildHomeEditorialData(articles: readonly BlogRegistryPost[]): HomeEditorialData {
  const sorted = articles
    .filter((article) => article.status === "published" && article.locale === "pt-BR")
    .toSorted((first, second) => Date.parse(second.updatedAt) - Date.parse(first.updatedAt));
  const selectionFields = (article: BlogRegistryPost) => article as BlogRegistryPost & EditorialSelectionFields;
  const featured = sorted.find((article) => selectionFields(article).editorial?.priority === "A")
    ?? sorted.find((article) => selectionFields(article).contentRole === "pillar")
    ?? sorted[0]
    ?? null;
  const secondary = sorted.filter((article) => article !== featured).slice(0, 3);
  const byTheme: Record<string, BlogRegistryPost[]> = {};
  for (const article of sorted) {
    const section = getBlogHubForCluster(article.cluster).id;
    if (section && (byTheme[section]?.length ?? 0) < 6) {
      (byTheme[section] ??= []).push(article);
    }
  }
  return {
    featured,
    secondary,
    recent: sorted.slice(0, 8),
    byTheme,
    editorPicks: sorted.filter((article) => selectionFields(article).editorial?.priority === "A").slice(0, 4),
  };
}
