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
    <aside>
      <h2 className="text-2xl font-semibold text-foreground">Quer testar seu currículo contra uma vaga real?</h2>
      <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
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
        className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4 transition hover:text-primary/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        Analisar currículo
        <ArrowRight className="h-4 w-4" />
      </Link>
    </aside>
  );
}
