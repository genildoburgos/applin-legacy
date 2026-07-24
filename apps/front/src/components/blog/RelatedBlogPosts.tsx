import Link from "next/link";
import type { BlogCommercialTarget, BlogPostSlug } from "@/lib/seo/blog";
import { getRecommendedBlogPosts, getRelatedBlogPosts } from "@/lib/seo/blog";

type RelatedBlogPostsProps =
  | {
      currentSlug: BlogPostSlug;
      contextPath?: never;
      heading?: string;
    }
  | {
      currentSlug?: never;
      contextPath: BlogCommercialTarget;
      heading?: string;
    };

export default function RelatedBlogPosts({ currentSlug, contextPath, heading = "Leituras relacionadas" }: RelatedBlogPostsProps) {
  const posts = currentSlug ? getRelatedBlogPosts(currentSlug) : getRecommendedBlogPosts(contextPath);

  if (posts.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-border pt-8" aria-labelledby="related-blog-posts-title">
      <h2 id="related-blog-posts-title" className="text-2xl font-semibold tracking-tight text-foreground">
        {heading}
      </h2>
      <div className="mt-5 grid gap-6 md:grid-cols-3">
        {posts.map((post) => (
          <article key={post.slug}>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{post.category}</p>
            <h3 className="mt-2 text-base font-semibold leading-6 text-foreground">
              <Link href={`/blog/${post.slug}`} className="underline-offset-4 hover:text-primary hover:underline">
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
