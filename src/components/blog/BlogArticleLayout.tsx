import type { ComponentType } from "react";
import Link from "next/link";
import type { BlogPost, BlogPostSlug } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS, getBlogBreadcrumb } from "@/lib/seo/blog";
import { formatBlogDate } from "@/lib/seo/date";
import BlogArticleCover from "@/components/blog/BlogArticleCover";
import BlogArticleContent from "@/components/blog/BlogArticleContent";
import BlogArticleSources from "@/components/blog/BlogArticleSources";
import BlogAuthorCard from "@/components/blog/BlogAuthorCard";
import BlogBreadcrumb from "@/components/blog/BlogBreadcrumb";
import BlogShareBar from "@/components/blog/BlogShareBar";
import BlogTableOfContents from "@/components/blog/BlogTableOfContents";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import BlogTopicTags from "@/components/blog/BlogTopicTags";
import { getWhatsAppUrl } from "@/lib/constants";
import { getBlogArticleToc } from "@/lib/editorial/blogToc";

interface BlogArticleLayoutProps {
  post: BlogPost & { slug: BlogPostSlug };
  Content: ComponentType;
}

export default function BlogArticleLayout({ post, Content }: BlogArticleLayoutProps) {
  const hasReviewedDate = Boolean(post.reviewedAt && post.reviewedAt !== post.updatedAt);
  const labels = BLOG_LOCALE_HUB_LABELS[post.locale];
  const breadcrumb = getBlogBreadcrumb(post);
  const tocItems = getBlogArticleToc(post.articleId);

  return (
    <article className="blog-layout mx-auto my-6 max-w-6xl px-6 pb-12 pt-8 md:my-10 md:pb-20 md:pt-14">
      <BlogBreadcrumb title={post.title} category={breadcrumb.label} categoryHref={breadcrumb.href} />

      {/* ARTICLE HEADER */}
      <header className="mt-8 space-y-5 border-b border-border pb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-5xl leading-tight">
          {post.title}
        </h1>

        <p className="text-lg md:text-xl leading-relaxed text-muted-foreground max-w-3xl">
          {post.heroAnswer}
        </p>

        <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <BlogAuthorCard authorName={post.authorName} locale={post.locale} compact />
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
              {post.publishedAt && (
                <span>{labels.publishedAt} <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt, post.locale)}</time></span>
              )}
              {post.publishedAt && <span aria-hidden="true">·</span>}
              <span>{labels.updatedAt} <time dateTime={post.updatedAt}>{formatBlogDate(post.updatedAt, post.locale)}</time></span>
              <span aria-hidden="true">·</span>
              <span>{post.readingTime} de leitura</span>
            </div>
          </div>
          <div className="sm:pr-3">
            <BlogShareBar title={post.title} locale={post.locale} compact />
          </div>
        </div>
        <div className="text-sm text-muted-foreground">
          {hasReviewedDate && post.reviewedAt && (
            <>
              <span>{labels.reviewedAt} <time dateTime={post.reviewedAt}>{formatBlogDate(post.reviewedAt, post.locale)}</time></span>
            </>
          )}
        </div>
      </header>

      {/* ARTICLE LAYOUT GRID */}
      <div className="mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-16">
        <div className="max-w-3xl space-y-10">
          <BlogArticleCover media={post.media} title={post.title} />

          <div className="block lg:hidden">
            <BlogTableOfContents items={tocItems} collapsible />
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
            <BlogArticleContent Content={Content} />
          </div>

          {post.faq && post.faq.length > 0 && (
            <section className="space-y-5 border-t border-border pt-10" aria-labelledby="blog-faq-title">
              <h2 id="blog-faq-title" className="text-2xl font-semibold text-foreground">
                {labels.faq}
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

          <BlogTopicTags tags={post.tags} />

          <div className="pt-4">
            <RelatedBlogPosts currentPost={post} />
          </div>

          <section className="rounded-xl border border-primary/20 bg-primary/5 p-6" aria-labelledby="blog-article-cta-title">
            <h2 id="blog-article-cta-title" className="text-xl font-semibold text-foreground">
              {labels.ctaTitle}
            </h2>
            <p className="mt-2 text-base leading-7 text-muted-foreground">
              {labels.ctaDescription}
            </p>
            <Link
              href={post.commercialTarget}
              className="mt-4 inline-flex rounded-md bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
            >
              {labels.ctaLabel}
            </Link>
          </section>

          <div className="blog-whatsapp-callout rounded-lg border p-5">
            <p className="text-sm font-semibold text-foreground">Ficou com alguma dúvida sobre este assunto?</p>
            <a href={getWhatsAppUrl("article", `Ola! Li o artigo "${post.title}" no blog da Applin e gostaria de tirar uma duvida.`)} target="_blank" rel="noopener noreferrer" className="blog-whatsapp-link mt-3 inline-flex rounded-md px-4 py-2.5 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--blog-whatsapp)] focus-visible:ring-offset-2">Tirar dúvidas pelo WhatsApp</a>
          </div>

        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-6">
            <BlogTableOfContents items={tocItems} />
          </div>
        </aside>
      </div>
    </article>
  );
}
