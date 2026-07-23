import type { ComponentType } from "react";
import type { BlogPost, BlogPostSlug } from "@/lib/seo/blog";
import { formatBlogDate } from "@/lib/seo/date";
import BlogArticleCta from "@/components/blog/BlogArticleCta";
import BlogArticleSources from "@/components/blog/BlogArticleSources";
import BlogBreadcrumb from "@/components/blog/BlogBreadcrumb";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";

interface BlogArticleLayoutProps {
  post: BlogPost & { slug: BlogPostSlug };
  Content: ComponentType;
}

export default function BlogArticleLayout({ post, Content }: BlogArticleLayoutProps) {
  const hasReviewedDate = Boolean(post.reviewedAt && post.reviewedAt !== post.updatedAt);

  return (
    <article className="mx-auto max-w-3xl px-6 py-16 md:py-24">
      <BlogBreadcrumb title={post.title} />

      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary">{post.category}</p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-foreground md:text-5xl">{post.title}</h1>
        <p className="mt-5 text-base text-muted-foreground">
          Por {post.authorName} · {post.readingTime} · Publicado em{" "}
          <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt, post.locale)}</time> · Atualizado em{" "}
          <time dateTime={post.updatedAt}>{formatBlogDate(post.updatedAt, post.locale)}</time>
          {hasReviewedDate && post.reviewedAt && (
            <>
              {" "}· Revisado em <time dateTime={post.reviewedAt}>{formatBlogDate(post.reviewedAt, post.locale)}</time>
            </>
          )}
        </p>
        <div className="mt-8 rounded-3xl border border-border bg-muted p-6">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">Resposta rápida</p>
          <p className="mt-3 text-xl font-semibold leading-8 text-foreground">{post.heroAnswer}</p>
        </div>
      </header>

      {post.keyTakeaways && post.keyTakeaways.length > 0 && (
        <section className="mt-8 rounded-3xl border border-border bg-card p-6" aria-labelledby="key-takeaways-title">
          <h2 id="key-takeaways-title" className="text-2xl font-bold text-foreground">
            Principais conclusões
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-6 text-muted-foreground">
            {post.keyTakeaways.map((takeaway) => (
              <li key={takeaway}>{takeaway}</li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-12">
        <Content />
      </div>

      <div className="mt-12">
        <BlogArticleCta
          articleSlug={post.slug}
          cluster={post.cluster}
          searchIntent={post.searchIntent}
          position="middle"
          destination={post.commercialTarget}
        />
      </div>

      {post.faq && post.faq.length > 0 && (
        <section className="mt-12" aria-labelledby="blog-faq-title">
          <h2 id="blog-faq-title" className="text-2xl font-bold text-foreground">
            Perguntas frequentes
          </h2>
          <div className="mt-4 space-y-5">
            {post.faq.map((item) => (
              <div key={item.question} className="rounded-2xl border border-border bg-card p-5">
                <h3 className="font-semibold text-foreground">{item.question}</h3>
                <p className="mt-2 text-base leading-7 text-muted-foreground">{item.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <BlogArticleSources sources={post.sources} />

      <div className="mt-12">
        <RelatedBlogPosts currentSlug={post.slug} />
      </div>

      <div className="mt-12">
        <BlogArticleCta
          articleSlug={post.slug}
          cluster={post.cluster}
          searchIntent={post.searchIntent}
          position="final"
          destination={post.commercialTarget}
        />
      </div>
    </article>
  );
}
