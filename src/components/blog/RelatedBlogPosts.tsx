import Link from "next/link";
import Image from "next/image";
import type { BlogCommercialTarget, BlogLocale, BlogPost, BlogPostSlug } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS, getBlogPostUrl, getRecommendedBlogPosts, getRelatedBlogPosts } from "@/lib/seo/blog";

type RelatedBlogPostsProps =
  | {
      currentPost: BlogPost & { slug: BlogPostSlug };
      currentSlug?: never;
      contextPath?: never;
      heading?: string;
    }
  | {
      currentPost?: never;
      currentSlug?: never;
      contextPath: BlogCommercialTarget;
      locale?: BlogLocale;
      heading?: string;
    };

export default function RelatedBlogPosts(props: RelatedBlogPostsProps) {
  const resolvedLocale: BlogLocale = props.currentPost ? props.currentPost.locale : props.locale ?? "pt-BR";
  const posts = props.currentPost ? getRelatedBlogPosts(props.currentPost) : getRecommendedBlogPosts(props.contextPath, resolvedLocale);
  const labels = BLOG_LOCALE_HUB_LABELS[resolvedLocale];
  const heading = props.heading;
  const resolvedHeading = heading ?? labels.related;

  if (posts.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-border pt-8" aria-labelledby="related-blog-posts-title">
      <h2 id="related-blog-posts-title" className="text-2xl font-semibold tracking-tight text-foreground">
        {resolvedHeading}
      </h2>
      <div className="mt-5 grid gap-6 md:grid-cols-3">
        {posts.map((post) => (
          <article key={post.slug}>
            {post.media?.coverHorizontal && (
              <Link href={getBlogPostUrl(post)} className="group/image mb-3 block overflow-hidden rounded-xl border border-border aspect-[1200/630]">
                <Image
                  src={post.media.coverHorizontal}
                  alt={post.media.coverAlt || post.title}
                  width={1200}
                  height={630}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="w-full h-full object-cover transition duration-300 group-hover/image:scale-[1.02]"
                  loading="lazy"
                />
              </Link>
            )}
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{post.category}</p>
            <h3 className="mt-2 text-base font-semibold leading-6 text-foreground">
              <Link href={getBlogPostUrl(post)} className="underline-offset-4 hover:text-primary hover:underline">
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
