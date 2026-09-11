import Image from "next/image";
import Link from "next/link";
import type { BlogRegistryPost } from "@/content/blog/registry";
import { getBlogAuthorUrl } from "@/lib/seo/blog";

interface ArticleCardProps { article: BlogRegistryPost; showImage?: boolean; }

export default function ArticleCard({ article, showImage = true }: ArticleCardProps) {
  const date = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(article.updatedAt));
  return <article className="h-full overflow-hidden rounded-[var(--editorial-radius)] border border-[var(--editorial-border)] bg-[var(--editorial-surface)]">
    {showImage && article.media?.coverHorizontal && <Image src={article.media.coverHorizontal} alt={article.media.coverAlt || article.title} width={640} height={336} className="aspect-[40/21] w-full object-cover" sizes="(min-width: 1024px) 33vw, 100vw" />}
    <div className="p-5"><p className="text-sm font-bold text-neutral-700">{article.category}</p>
      <h3 className="mt-2 text-xl font-bold leading-tight"><Link href={`/blog/${article.slug}`} className="hover:underline focus-visible:outline-2">{article.title}</Link></h3>
      <p className="mt-3 line-clamp-3 text-sm leading-6 text-neutral-700">{article.excerpt}</p>
      <p className="mt-4 text-xs text-neutral-600">Por <Link href={getBlogAuthorUrl(article.authorName)} className="hover:text-primary hover:underline">{article.authorName}</Link> · <time dateTime={article.updatedAt}>{date}</time></p></div>
  </article>;
}
