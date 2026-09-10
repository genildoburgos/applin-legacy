import Link from "next/link";
import type { BlogPost } from "@/lib/seo/blog";
import { getBlogPostUrl } from "@/lib/seo/blog";

export default function BlogArchiveGrid({ posts }: { posts: readonly BlogPost[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <article key={post.articleId} className="rounded-xl border border-border p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">{post.category}</p>
          <h2 className="mt-3 text-xl font-semibold leading-7 text-foreground">
          <Link href={getBlogPostUrl(post)} className="hover:text-primary hover:underline">{post.title}</Link>
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{post.excerpt}</p>
          <time dateTime={post.updatedAt} className="mt-4 block text-xs text-muted-foreground">Atualizado em {new Date(`${post.updatedAt}T12:00:00`).toLocaleDateString("pt-BR")}</time>
        </article>
      ))}
    </div>
  );
}
