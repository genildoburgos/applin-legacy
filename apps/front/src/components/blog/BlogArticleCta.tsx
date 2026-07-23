"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BlogCluster, BlogCommercialTarget, BlogPostSlug, BlogSearchIntent } from "@/lib/seo/blog";
import { trackEvent } from "@/lib/analytics";

interface BlogArticleCtaProps {
  articleSlug: BlogPostSlug;
  cluster: BlogCluster;
  searchIntent: BlogSearchIntent;
  position: "middle" | "final";
  destination: BlogCommercialTarget;
}

export default function BlogArticleCta({ articleSlug, cluster, searchIntent, position, destination }: BlogArticleCtaProps) {
  return (
    <aside className="rounded-3xl border border-border bg-card p-6 shadow-sm">
      <h2 className="text-2xl font-bold text-foreground">Quer testar seu currículo contra uma vaga real?</h2>
      <p className="mt-3 text-muted-foreground">
        Use o Applin para gerar preview, score ATS e uma versão otimizada do currículo.
      </p>
      <Link
        href={destination}
        onClick={() =>
          trackEvent("clicou_cta_blog", {
            article_slug: articleSlug,
            cluster,
            search_intent: searchIntent,
            position,
            destination,
          })
        }
        className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-bold text-primary-foreground transition hover:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        Analisar currículo
        <ArrowRight className="h-4 w-4" />
      </Link>
    </aside>
  );
}
