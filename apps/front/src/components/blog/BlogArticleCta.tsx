"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BlogArticleId, BlogCluster, BlogCommercialTarget, BlogLocale, BlogPostSlug, BlogSearchIntent } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS, getLocalizedBlogCommercialDestination } from "@/lib/seo/blog";
import { trackEvent } from "@/lib/analytics";
import { useUtmParams } from "@/hooks/useUtmParams";
import type { CanvasPersonaKey } from "@/hooks/useCanvasPersona";

interface BlogArticleCtaProps {
  articleId: BlogArticleId;
  articleSlug: BlogPostSlug;
  locale: BlogLocale;
  cluster: BlogCluster;
  searchIntent: BlogSearchIntent;
  position: "middle" | "final";
  destination: BlogCommercialTarget;
  persona?: CanvasPersonaKey;
}

export default function BlogArticleCta({
  articleId,
  articleSlug,
  locale,
  cluster,
  searchIntent,
  position,
  destination,
  persona,
}: BlogArticleCtaProps) {
  const labels = BLOG_LOCALE_HUB_LABELS[locale];
  const { buildCanvasUrl } = useUtmParams();
  const localizedDestination = getLocalizedBlogCommercialDestination(destination, locale);

  const isCanvasTarget =
    localizedDestination === "/canvas" ||
    localizedDestination.startsWith("/canvas?");

  const href = isCanvasTarget
    ? buildCanvasUrl({ para: persona })
    : localizedDestination;

  return (
    <aside>
      <h2 className="text-2xl font-semibold text-foreground">{labels.ctaTitle}</h2>
      <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
        {labels.ctaDescription}
      </p>
      <Link
        href={href}
        onClick={() =>
          trackEvent("clicou_cta_blog", {
            article_id: articleId,
            article_slug: articleSlug,
            locale,
            cluster,
            search_intent: searchIntent,
            position,
            destination: href,
          })
        }
        className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4 transition hover:text-primary/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {labels.ctaLabel}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </aside>
  );
}
