import type { BlogRegistryPost } from "@/content/blog/registry";
import type { BlogCluster } from "@/content/blog/config";
import { getBlogTopicUrl } from "@/lib/seo/blog";

export interface HomeEditorialData {
  featured: BlogRegistryPost | null;
  secondary: BlogRegistryPost[];
  recent: BlogRegistryPost[];
  byTheme: Record<string, BlogRegistryPost[]>;
  editorPicks: BlogRegistryPost[];
}

export const CLUSTER_TO_SECTION: Record<BlogCluster, string> = {
  "ats-fundamentos": "curriculo",
  "formatacao-legibilidade": "curriculo",
  "palavras-chave": "curriculo",
  "plataformas-recrutamento": "emprego",
  carreira: "carreira",
  "profissoes-oficios": "profissoes",
  "profissionais-50-plus": "mercado-de-trabalho",
  "experiencia-informal-autonomo": "mercado-de-trabalho",
  "retorno-mercado": "mercado-de-trabalho",
};

export function getBlogSectionHref(cluster: BlogCluster): string {
  return `/blog#${CLUSTER_TO_SECTION[cluster]}`;
}

const CATEGORY_TO_TOPIC: Record<string, string> = {
  "Currículo ATS": "currículo ATS",
  "Formatação e legibilidade": "currículo PDF ATS",
  "Formatação & Modelos": "modelo de currículo",
  "Palavras-chave": "palavras-chave para currículo",
  "Otimização & IA": "IA currículo",
  "Gupy & Plataformas": "Gupy",
  "Profissionais 50+": "currículo profissional",
  "Retorno ao mercado": "retorno ao mercado",
};

/**
 * Resolves the breadcrumb destination for an article category.
 *
 * Curated categories keep their editorial hub as the canonical destination.
 * For categories that are not in the curated map, use an article tag so the
 * breadcrumb still points to a real generated topic page. This keeps new
 * articles from silently falling back to the generic blog section.
 */
export function getBlogCategoryHref(category: string, cluster: BlogCluster, tags: readonly string[] = []): string {
  const topic = CATEGORY_TO_TOPIC[category];
  const fallbackTopic = tags.find((tag) => tag.trim().length > 0);
  const resolvedTopic = topic ?? fallbackTopic;
  return resolvedTopic ? getBlogTopicUrl(resolvedTopic) : getBlogSectionHref(cluster);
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
    const section = CLUSTER_TO_SECTION[article.cluster];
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
