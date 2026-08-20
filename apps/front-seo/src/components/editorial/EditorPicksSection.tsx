import type { BlogRegistryPost } from "@/content/blog/registry";
import ArticleCard from "./ArticleCard";
export default function EditorPicksSection({ editorPicks }: { editorPicks: BlogRegistryPost[] }) {
  if (!editorPicks.length) return null;
  return <section aria-labelledby="editor-picks-heading"><h2 id="editor-picks-heading" className="mb-5 text-2xl font-black sm:text-3xl">Seleção do editor</h2><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{editorPicks.map((article) => <ArticleCard key={article.articleId} article={article} />)}</div></section>;
}
