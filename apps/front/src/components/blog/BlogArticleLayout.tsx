import type { ComponentType } from "react";
import { HelpCircle, CheckCircle2, ShieldCheck } from "lucide-react";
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

const FacebookIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
  </svg>
);

const YoutubeIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17z" />
    <polygon points="10 15 15 12 10 9" />
  </svg>
);

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export default function BlogArticleLayout({ post, Content }: BlogArticleLayoutProps) {
  const hasReviewedDate = Boolean(post.reviewedAt && post.reviewedAt !== post.updatedAt);
  const labels = BLOG_LOCALE_HUB_LABELS[post.locale];

  return (
    <article className="mx-auto max-w-6xl px-6 py-12 md:py-20">
      <BlogBreadcrumb title={post.title} locale={post.locale} />

      {/* FULL-WIDTH HEADER */}
      <header className="mt-8 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-8 items-start border-b border-border pb-8">
        <div className="space-y-5">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            {post.category}
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl leading-tight">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground pt-1">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground/70" />
              <span>{labels.factChecked}</span>
            </span>
            {hasReviewedDate && (
              <>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-muted-foreground/70" />
                  <span>{labels.factualReview}</span>
                </span>
              </>
            )}
          </div>

          <div className="my-6 border-l-2 border-border pl-5 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
              {labels.quickAnswer}
            </span>
            <p className="text-lg md:text-xl leading-relaxed text-foreground font-medium">
              {post.heroAnswer}
            </p>
          </div>

          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground pt-2">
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
        </div>

        {/* SOCIAL NETWORKS (REPLICATED FROM FOOTER) */}
        <div className="flex md:flex-col gap-4 text-muted-foreground items-center pt-2 md:pt-6 border-t md:border-t-0 border-border md:pl-8">
          <a
            href="https://www.facebook.com/applin.ia/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition p-1 hover:scale-110 duration-200"
            aria-label="Facebook"
          >
            <FacebookIcon className="h-5 w-5" />
          </a>
          <a
            href="https://www.linkedin.com/company/applin-ia"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition p-1 hover:scale-110 duration-200"
            aria-label="LinkedIn"
          >
            <LinkedinIcon className="h-5 w-5" />
          </a>
          <a
            href="https://www.instagram.com/applin.ia/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition p-1 hover:scale-110 duration-200"
            aria-label="Instagram"
          >
            <InstagramIcon className="h-5 w-5" />
          </a>
          <a
            href="https://www.tiktok.com/@applin.ia"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition p-1 hover:scale-110 duration-200"
            aria-label="TikTok"
          >
            <TikTokIcon className="h-5 w-5" />
          </a>
          <a
            href="https://www.youtube.com/@applin_ia"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition p-1 hover:scale-110 duration-200"
            aria-label="YouTube"
          >
            <YoutubeIcon className="h-5 w-5" />
          </a>
        </div>
      </header>

      {/* ARTICLE LAYOUT GRID */}
      <div className="mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-16">
        <div className="max-w-3xl space-y-10">
          <BlogArticleCover media={post.media} title={post.title} />

          <div className="block lg:hidden">
            <BlogTableOfContents collapsible />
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

          <BlogArticleBlocks post={post} position="middle" />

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
              persona={post.persona}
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
