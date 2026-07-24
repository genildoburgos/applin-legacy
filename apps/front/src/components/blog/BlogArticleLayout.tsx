import type { ComponentType } from "react";
import { Sparkles, HelpCircle, CheckCircle2 } from "lucide-react";
import type { BlogPost, BlogPostSlug } from "@/lib/seo/blog";
import { formatBlogDate } from "@/lib/seo/date";
import BlogArticleCta from "@/components/blog/BlogArticleCta";
import BlogArticleSources from "@/components/blog/BlogArticleSources";
import BlogAuthorCard from "@/components/blog/BlogAuthorCard";
import BlogBreadcrumb from "@/components/blog/BlogBreadcrumb";
import BlogShareBar from "@/components/blog/BlogShareBar";
import BlogSidebarCta from "@/components/blog/BlogSidebarCta";
import BlogTableOfContents from "@/components/blog/BlogTableOfContents";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";

interface BlogArticleLayoutProps {
  post: BlogPost & { slug: BlogPostSlug };
  Content: ComponentType;
}

export default function BlogArticleLayout({ post, Content }: BlogArticleLayoutProps) {
  const hasReviewedDate = Boolean(post.reviewedAt && post.reviewedAt !== post.updatedAt);

  return (
    <article className="mx-auto max-w-7xl px-6 py-12 md:py-20">
      <BlogBreadcrumb title={post.title} />

      {/* Main 2-Column Grid Layout for Desktop */}
      <div className="mt-6 lg:grid lg:grid-cols-12 lg:gap-12">
        {/* Primary Article Content Column */}
        <div className="lg:col-span-8 space-y-10">
          <header className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              {post.category}
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-5xl leading-tight">
              {post.title}
            </h1>

            <p className="text-sm text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>Por <strong className="text-foreground font-semibold">{post.authorName}</strong></span>
              <span>·</span>
              <span>{post.readingTime}</span>
              <span>·</span>
              <span>Publicado em <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt, post.locale)}</time></span>
              <span>·</span>
              <span>Atualizado em <time dateTime={post.updatedAt}>{formatBlogDate(post.updatedAt, post.locale)}</time></span>
              {hasReviewedDate && post.reviewedAt && (
                <>
                  <span>·</span>
                  <span>Revisado em <time dateTime={post.reviewedAt}>{formatBlogDate(post.reviewedAt, post.locale)}</time></span>
                </>
              )}
            </p>

            {/* TL;DR / Resposta Rápida Box */}
            <div className="rounded-2xl border border-primary/20 bg-card p-6 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
                <Sparkles className="h-4 w-4" />
                <span>Resposta rápida</span>
              </div>
              <p className="mt-3 text-base md:text-lg font-medium leading-relaxed text-foreground">
                {post.heroAnswer}
              </p>
            </div>
          </header>

          {/* Mobile TOC view (visible only on small screens) */}
          <div className="block lg:hidden">
            <BlogTableOfContents />
          </div>

          {/* Key Takeaways */}
          {post.keyTakeaways && post.keyTakeaways.length > 0 && (
            <section className="rounded-2xl border border-border bg-card p-6 shadow-sm" aria-labelledby="key-takeaways-title">
              <h2 id="key-takeaways-title" className="text-xl font-bold text-foreground flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                <span>Principais conclusões</span>
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                {post.keyTakeaways.map((takeaway) => (
                  <li key={takeaway} className="flex items-start gap-2.5">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                    <span className="leading-relaxed">{takeaway}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Article Main Text Content */}
          <div className="prose prose-neutral dark:prose-invert max-w-none">
            <Content />
          </div>

          {/* Middle Article CTA */}
          <div className="pt-4">
            <BlogArticleCta
              articleSlug={post.slug}
              cluster={post.cluster}
              searchIntent={post.searchIntent}
              position="middle"
              destination={post.commercialTarget}
            />
          </div>

          {/* FAQ Section */}
          {post.faq && post.faq.length > 0 && (
            <section className="space-y-4 pt-4" aria-labelledby="blog-faq-title">
              <h2 id="blog-faq-title" className="text-2xl font-bold text-foreground flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-primary" />
                <span>Perguntas frequentes</span>
              </h2>
              <div className="space-y-4">
                {post.faq.map((item) => (
                  <div key={item.question} className="rounded-2xl border border-border bg-card p-5">
                    <h3 className="font-bold text-foreground text-base">{item.question}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Sources */}
          <BlogArticleSources sources={post.sources} />

          {/* Author Card */}
          <BlogAuthorCard authorName={post.authorName} />

          {/* Mobile Share Bar */}
          <div className="block lg:hidden pt-2">
            <BlogShareBar title={post.title} />
          </div>

          {/* Related Articles */}
          <div className="pt-4">
            <RelatedBlogPosts currentSlug={post.slug} />
          </div>

          {/* Final CTA */}
          <div className="pt-4">
            <BlogArticleCta
              articleSlug={post.slug}
              cluster={post.cluster}
              searchIntent={post.searchIntent}
              position="final"
              destination={post.commercialTarget}
            />
          </div>
        </div>

        {/* Sticky Desktop Sidebar Column (4 cols) */}
        <aside className="hidden lg:block lg:col-span-4">
          <div className="sticky top-24 space-y-6">
            <BlogTableOfContents />
            <BlogSidebarCta destination={post.commercialTarget} />
            <BlogShareBar title={post.title} />
          </div>
        </aside>
      </div>
    </article>
  );
}
