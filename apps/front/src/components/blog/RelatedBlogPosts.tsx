import Link from "next/link";
import type { BlogPostSlug } from "@/lib/seo/blog";
import { getPublishedBlogPosts, getRelatedBlogPosts } from "@/lib/seo/blog";

interface RelatedBlogPostsProps {
  currentSlug?: BlogPostSlug;
  heading?: string;
}

export default function RelatedBlogPosts({ currentSlug, heading = "Leituras relacionadas" }: RelatedBlogPostsProps) {
  const posts = currentSlug ? getRelatedBlogPosts(currentSlug) : getPublishedBlogPosts().slice(0, 3);

  if (posts.length === 0) {
    return null;
  }

  return (
    <section className="rounded-3xl border border-border bg-card p-6" aria-labelledby="related-blog-posts-title">
      <h2 id="related-blog-posts-title" className="text-2xl font-bold tracking-tight text-foreground">
        {heading}
      </h2>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {posts.map((post) => (
          <article key={post.slug} className="rounded-2xl border border-border bg-background p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{post.category}</p>
            <h3 className="mt-3 text-base font-semibold leading-6 text-foreground">
              <Link href={`/blog/${post.slug}`} className="hover:text-primary">
                {post.title}
              </Link>
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{post.excerpt}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
