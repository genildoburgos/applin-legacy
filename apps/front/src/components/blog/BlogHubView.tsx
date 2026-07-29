"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Search, X } from "lucide-react";
import type { BlogLocale, BlogPost } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS, getBlogPostUrl } from "@/lib/seo/blog";
import { formatBlogDate } from "@/lib/seo/date";

interface BlogHubViewProps {
  posts: readonly BlogPost[];
  locale: BlogLocale;
}

export default function BlogHubView({ posts, locale }: BlogHubViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const labels = BLOG_LOCALE_HUB_LABELS[locale];

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [posts]);

  // Filter posts
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesCategory = selectedCategory === "all" || post.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.description.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);

      return matchesCategory && matchesQuery;
    });
  }, [posts, selectedCategory, searchQuery]);

  const featuredPost = filteredPosts[0];
  const secondaryPosts = filteredPosts.slice(1);

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4 border-b border-border/60 pb-8 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              selectedCategory === "all"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {labels.allGuides} ({posts.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                selectedCategory === cat
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={labels.searchPlaceholder}
            className="w-full rounded-full border border-border bg-background py-2 pl-9 pr-9 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label={labels.clearSearchAria}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <div className="border-b border-border pb-8 text-muted-foreground">
          <p className="text-base">{labels.noResults}</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setSearchQuery("");
            }}
            className="mt-4 inline-flex items-center text-xs font-semibold text-primary hover:underline"
          >
            {labels.clearFilters}
          </button>
        </div>
      ) : (
        <>
          {/* Featured Hero Article */}
          {featuredPost && (
            <article className="group border-b border-border pb-10">
              {featuredPost.media?.coverHorizontal && (
                <Link href={getBlogPostUrl(featuredPost)} className="block overflow-hidden rounded-2xl border border-border shadow-sm mb-6 aspect-[1200/630]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={featuredPost.media.coverHorizontal}
                    alt={featuredPost.media.coverAlt || featuredPost.title}
                    className="w-full h-full object-cover transition duration-300 group-hover:scale-[1.01]"
                    loading="eager"
                    decoding="async"
                  />
                </Link>
              )}
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="flex-1 space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                      {labels.featured}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {featuredPost.category}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {featuredPost.readingTime}
                    </span>
                  </div>

                  <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                    <Link href={getBlogPostUrl(featuredPost)} className="underline-offset-4 transition-colors group-hover:text-primary group-hover:underline">
                      {featuredPost.title}
                    </Link>
                  </h2>

                  <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
                    {featuredPost.excerpt}
                  </p>

                  <div className="flex items-center justify-between pt-2">
                    <div className="text-xs text-muted-foreground">
                      {labels.by} <span className="font-semibold text-foreground">{featuredPost.authorName}</span> ·{" "}
                      <time dateTime={featuredPost.updatedAt}>
                        {formatBlogDate(featuredPost.updatedAt, featuredPost.locale)}
                      </time>
                    </div>

                    <Link
                      href={getBlogPostUrl(featuredPost)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary underline underline-offset-4"
                      aria-label={`Ler guia completo: ${featuredPost.title}`}
                    >
                      <span>{labels.readFull}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          )}

          {/* Secondary Posts Grid */}
          {secondaryPosts.length > 0 && (
            <div className="divide-y divide-border">
              {secondaryPosts.map((post) => (
                <article
                  key={post.slug}
                  className="group py-7"
                >
                  <div className="flex flex-col md:flex-row gap-6 items-start">
                    {post.media?.coverHorizontal && (
                      <Link href={getBlogPostUrl(post)} className="w-full md:w-56 shrink-0 overflow-hidden rounded-xl border border-border shadow-sm aspect-[1200/630]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={post.media.coverHorizontal}
                          alt={post.media.coverAlt || post.title}
                          className="w-full h-full object-cover transition duration-300 group-hover:scale-[1.02]"
                          loading="lazy"
                          decoding="async"
                        />
                      </Link>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="font-medium uppercase tracking-[0.16em]">
                            {post.category}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {post.readingTime}
                          </span>
                        </div>

                        <h3 className="text-xl font-semibold leading-snug text-foreground">
                          <Link href={getBlogPostUrl(post)} className="underline-offset-4 transition-colors group-hover:text-primary group-hover:underline">
                            {post.title}
                          </Link>
                        </h3>

                        <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
                          {post.excerpt}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">
                          <time dateTime={post.updatedAt}>{formatBlogDate(post.updatedAt, post.locale)}</time>
                        </span>

                        <Link
                          href={getBlogPostUrl(post)}
                          className="inline-flex items-center gap-1 font-semibold text-primary underline underline-offset-4"
                          aria-label={`Ler guia completo: ${post.title}`}
                        >
                          <span>{labels.read}</span>
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <section className="mt-4 border-t border-border pt-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{labels.hubToolEyebrow}</p>
                <h3 className="text-xl font-semibold text-foreground">
                  {labels.hubToolTitle}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {labels.hubToolDescription}
                </p>
              </div>

              <Link
                href="/canvas"
                className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span>{labels.hubToolLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
