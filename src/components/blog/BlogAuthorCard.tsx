"use client";

import type { BlogLocale } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS, getBlogAuthorUrl } from "@/lib/seo/blog";
import Link from "next/link";

interface BlogAuthorCardProps {
  authorName?: string;
  locale: BlogLocale;
  compact?: boolean;
}

export default function BlogAuthorCard({ authorName = "Genildo Burgos", locale, compact = false }: BlogAuthorCardProps) {
  const labels = BLOG_LOCALE_HUB_LABELS[locale];

  return (
    <section className={compact ? "" : "border-t border-border pt-8"} aria-label={labels.authorAbout}>
      <div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold"><Link href={getBlogAuthorUrl(authorName)} className="blog-link">{authorName}</Link></h3>
          </div>
          {!compact && (
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {labels.authorBio}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
