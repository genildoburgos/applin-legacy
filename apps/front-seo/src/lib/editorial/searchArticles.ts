import type { BlogRegistryPost } from "@/content/blog/registry";

export interface SearchResult {
  article: BlogRegistryPost;
  matchField: "title" | "description" | "excerpt" | "category";
}

function normalize(value: string): string {
  return value.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function searchArticles(
  articles: readonly BlogRegistryPost[],
  query: string,
  locale = "pt-BR",
): SearchResult[] {
  const normalizedQuery = normalize(query.trim());
  if (query.trim().length < 2) return [];
  const fields = ["title", "description", "excerpt", "category"] as const;
  const results: SearchResult[] = [];
  for (const article of articles) {
    if (article.locale !== locale) continue;
    const matchField = fields.find((field) => normalize(article[field]).includes(normalizedQuery));
    if (matchField) results.push({ article, matchField });
    if (results.length === 20) break;
  }
  return results;
}
