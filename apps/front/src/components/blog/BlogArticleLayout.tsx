import type { ComponentType } from "react";
import { HelpCircle } from "lucide-react";
import type { BlogPost, BlogPostSlug } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS } from "@/lib/seo/blog";
import { formatBlogDate } from "@/lib/seo/date";
import BlogArticleCta from "@/components/blog/BlogArticleCta";
import BlogArticleCover from "@/components/blog/BlogArticleCover";
import BlogArticleBlocks from "@/components/blog/BlogArticleBlocks";
import BlogArticleSources from "@/components/blog/BlogArticleSources";
import BlogAuthorCard from "@/components/blog/BlogAuthorCard";
import BlogBreadcrumb from "@/components/blog/BlogBreadcrumb";
import BlogShareBar from "@/components/blog/BlogShareBar";
import BlogTableOfContents from "@/components/blog/BlogTableOfContents";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";

interface BlogArticleLayoutProps {
  post: BlogPost & { slug: BlogPostSlug };
  Content: ComponentType;
}

export default function BlogArticleLayout({ post, Content }: BlogArticleLayoutProps) {
  const hasReviewedDate = Boolean(post.reviewedAt && post.reviewedAt !== post.updatedAt);
  const labels = BLOG_LOCALE_HUB_LABELS[post.locale];

  return (
    <article className="mx-auto max-w-6xl px-6 py-12 md:py-20">
      <BlogBreadcrumb title={post.title} locale={post.locale} />

      <div className="mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-16">
        <div className="max-w-3xl space-y-10">
          <header className="space-y-5">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              {post.category}
            </div>

            <h1 className="text-4xl font-semibold tracking-tight text-foreground md:text-5xl leading-tight">
              {post.title}
            </h1>

            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
              <span>{labels.by} <strong className="text-foreground font-semibold">{post.authorName}</strong></span>
              <span>·</span>
              <span>{post.readingTime}</span>
              <span>·</span>
              <span>{labels.publishedAt} <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt, post.locale)}</time></span>
              <span>·</span>
              <span>{labels.updatedAt} <time dateTime={post.updatedAt}>{formatBlogDate(post.updatedAt, post.locale)}</time></span>
              {hasReviewedDate && post.reviewedAt && (
                <>
                  <span>·</span>
                  <span>{labels.reviewedAt} <time dateTime={post.reviewedAt}>{formatBlogDate(post.reviewedAt, post.locale)}</time></span>
                </>
              )}
            </p>

            <p className="border-l-2 border-border pl-5 text-xl leading-9 text-foreground">
              {post.heroAnswer}
            </p>
          </header>

          <BlogArticleCover media={post.media} title={post.title} />

          <div className="block lg:hidden">
            <BlogTableOfContents />
          </div>

          {post.keyTakeaways && post.keyTakeaways.length > 0 && (
            <section className="border-y border-border py-6" aria-labelledby="key-takeaways-title">
              <h2 id="key-takeaways-title" className="text-lg font-semibold text-foreground">
                {labels.keyTakeaways}
              </h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-7 text-muted-foreground">
                {post.keyTakeaways.map((takeaway) => (
                  <li key={takeaway}>{takeaway}</li>
                ))}
              </ul>
            </section>
          )}

          <div className="prose prose-neutral dark:prose-invert max-w-none prose-headings:font-semibold prose-h2:mt-14 prose-h2:border-t prose-h2:border-border prose-h2:pt-10 prose-p:leading-8 prose-li:leading-8">
            <Content />
          </div>

          <BlogArticleBlocks post={post} position="before-faq" />

          {post.faq && post.faq.length > 0 && (
            <section className="space-y-5 border-t border-border pt-10" aria-labelledby="blog-faq-title">
              <h2 id="blog-faq-title" className="flex items-center gap-2 text-2xl font-semibold text-foreground">
                <HelpCircle className="h-5 w-5 text-primary" />
                <span>{labels.faq}</span>
              </h2>
              <div className="divide-y divide-border">
                {post.faq.map((item) => (
                  <div key={item.question} className="py-5">
                    <h3 className="text-base font-semibold text-foreground">{item.question}</h3>
                    <p className="mt-2 text-base leading-7 text-muted-foreground">{item.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <BlogArticleSources sources={post.sources} locale={post.locale} />

          <BlogAuthorCard authorName={post.authorName} locale={post.locale} />

          <div className="block lg:hidden pt-2">
            <BlogShareBar title={post.title} locale={post.locale} />
          </div>

          <div className="pt-4">
            <RelatedBlogPosts currentPost={post} />
          </div>

          <BlogArticleBlocks post={post} position="final" />

          <div className="border-t border-border pt-8">
            <BlogArticleCta
              articleId={post.articleId}
              articleSlug={post.slug}
              locale={post.locale}
              cluster={post.cluster}
              searchIntent={post.searchIntent}
              position="final"
              destination={post.commercialTarget}
            />
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-6">
            <BlogTableOfContents />
            <BlogShareBar title={post.title} locale={post.locale} />
          </div>
        </aside>
      </div>
    </article>
  );
}
