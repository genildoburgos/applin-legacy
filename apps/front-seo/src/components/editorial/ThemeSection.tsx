import type { BlogRegistryPost } from "@/content/blog/registry";
import ArticleCard from "./ArticleCard";
interface ThemeSectionProps { title: string; anchorId: string; articles: BlogRegistryPost[]; }
export default function ThemeSection({ title, anchorId, articles }: ThemeSectionProps) {
  if (!articles.length) return null;
  return <section id={anchorId} aria-labelledby={`${anchorId}-heading`} className="scroll-mt-24"><h2 id={`${anchorId}-heading`} className="mb-5 border-b-2 border-[var(--editorial-section-border)] pb-3 text-2xl font-black sm:text-3xl">{title}</h2><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{articles.map((article) => <ArticleCard key={article.articleId} article={article} />)}</div></section>;
}
