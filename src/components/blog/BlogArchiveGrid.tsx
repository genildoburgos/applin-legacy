import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "@/lib/seo/blog";
import { getBlogPostUrl } from "@/lib/seo/blog";

export default function BlogArchiveGrid({ posts }: { posts: readonly BlogPost[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <article key={post.articleId} className="h-full overflow-hidden rounded-xl border border-border bg-background">
          {post.media?.coverHorizontal && <Image src={post.media.coverHorizontal} alt={post.media.coverAlt || post.title} width={640} height={336} className="aspect-[40/21] w-full object-cover" sizes="(min-width: 1024px) 33vw, 100vw" />}
          <div className="p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">{post.category}</p>
            <h2 className="mt-3 text-xl font-semibold leading-7 text-foreground"><Link href={getBlogPostUrl(post)} className="hover:text-primary hover:underline">{post.title}</Link></h2>
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">{post.excerpt}</p>
            <p className="mt-4 text-xs text-muted-foreground">Por {post.authorName} Â· <time dateTime={post.updatedAt}>Atualizado em {new Date(`${post.updatedAt}T12:00:00`).toLocaleDateString("pt-BR")}</time></p>
          </div>
        </article>
      ))}
    </div>
  );
}
