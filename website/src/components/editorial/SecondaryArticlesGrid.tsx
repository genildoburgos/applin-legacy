import type { BlogRegistryPost } from "@/content/blog/registry";
import ArticleCard from "./ArticleCard";
export default function SecondaryArticlesGrid({ secondary }: { secondary: BlogRegistryPost[] }) {
  if (!secondary.length) return null;
  return <section aria-label="Conteúdos secundários" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">{secondary.map((article) => <ArticleCard key={article.articleId} article={article} showImage={false} />)}</section>;
}
