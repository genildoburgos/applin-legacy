"use client";

import type { BlogPost } from "@/lib/seo/blog";
import BlogProductBanner from "./BlogProductBanner";
import BlogTemplateDownloadCta from "./BlogTemplateDownloadCta";
import BlogProductGuide from "./BlogProductGuide";

interface BlogArticleBlocksProps {
  post: BlogPost;
  position: "middle" | "final";
}

/**
 * Renders at most ONE contextual commercial block per article.
 *
 * Rules (max 2 commercial touches per article):
 *   1. One contextual block in the "middle" of the content.
 *   2. One lightweight CTA at the end (handled by BlogArticleCta, not here).
 *
 * Cluster-based defaults (when manifest doesn't specify `blocks`):
 *   - profissoes-oficios / carreira / first-job → Template download (middle)
 *   - ats-fundamentos / plataformas-recrutamento / palavras-chave → Product guide (middle)
 *   - retorno-mercado / experiencia-informal-autonomo / profissionais-50-plus → Banner (middle)
 *   - Informational / other → Nothing in the middle (only CTA final exists)
 *
 * If the manifest explicitly sets `blocks`, that takes precedence.
 */
export default function BlogArticleBlocks({ post, position }: BlogArticleBlocksProps) {
  const blocks = post.blocks;

  // Resolve which single block to render at "middle" position
  if (position === "middle") {
    // Explicit manifest takes priority
    if (blocks) {
      if (blocks.templateDownload?.enabled) {
        return <BlogTemplateDownloadCta locale={post.locale} enabled={true} />;
      }
      if (blocks.productGuide?.enabled) {
        return <BlogProductGuide post={post} enabled={true} />;
      }
      if (blocks.productBanner?.enabled) {
        return <BlogProductBanner locale={post.locale} enabled={true} persona={post.persona} />;
      }
      return null;
    }

    // Cluster-based defaults
    if (
      post.cluster === "profissoes-oficios" ||
      post.cluster === "carreira"
    ) {
      return <BlogTemplateDownloadCta locale={post.locale} enabled={true} />;
    }

    if (
      post.cluster === "ats-fundamentos" ||
      post.cluster === "plataformas-recrutamento" ||
      post.cluster === "palavras-chave"
    ) {
      return <BlogProductGuide post={post} enabled={true} />;
    }

    if (
      post.cluster === "retorno-mercado" ||
      post.cluster === "experiencia-informal-autonomo" ||
      post.cluster === "profissionais-50-plus"
    ) {
      return <BlogProductBanner locale={post.locale} enabled={true} persona={post.persona} />;
    }

    // Informational or unmatched cluster: no middle block
    return null;
  }

  // "final" position: nothing here — BlogArticleCta handles the final CTA
  return null;
}
