import type { BlogRegistryPost } from "@/content/blog/registry";
import ArticleCard from "./ArticleCard";
export default function RecentPublicationsSection({ recent }: { recent: BlogRegistryPost[] }) {
  if (!recent.length) return null;
  return <section id="publicacoes-recentes" aria-labelledby="recent-heading"><h2 id="recent-heading" className="mb-5 text-2xl font-black sm:text-3xl">Publicações recentes</h2><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{recent.map((article) => <ArticleCard key={article.articleId} article={article} />)}</div></section>;
}
