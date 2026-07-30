"use client";

import type { BlogPost } from "@/lib/seo/blog";
import BlogProductBanner from "./BlogProductBanner";
import BlogTemplateDownloadCta from "./BlogTemplateDownloadCta";
import BlogProductGuide from "./BlogProductGuide";

interface BlogArticleBlocksProps {
  post: BlogPost;
  position: "middle" | "before-faq" | "final";
}

export default function BlogArticleBlocks({ post, position }: BlogArticleBlocksProps) {
  // Resolve blocks, using strategic defaults if not specified in the manifest
  let blocks = post.blocks;

  if (!blocks) {
    if (post.cluster === "profissoes-oficios") {
      blocks = {
        templateDownload: { enabled: true, position: "middle" },
        productBanner: { enabled: true, position: "final" }
      };
    } else if (
      post.cluster === "ats-fundamentos" ||
      post.cluster === "plataformas-recrutamento" ||
      post.cluster === "palavras-chave"
    ) {
      blocks = {
        productGuide: { enabled: true },
        productBanner: { enabled: true, position: "final" }
      };
    } else {
      blocks = {
        productBanner: { enabled: true, position: "middle" },
        templateDownload: { enabled: true, position: "final" }
      };
    }
  }

  // Resolve if banner is enabled and matches current position
  const isBannerEnabled = Boolean(blocks.productBanner?.enabled);
  const bannerPosition = blocks.productBanner?.position || "before-faq";
  const renderBanner = isBannerEnabled && bannerPosition === position;

  // Resolve if template download is enabled and matches current position
  const isTemplateEnabled = Boolean(blocks.templateDownload?.enabled);
  const templatePosition = blocks.templateDownload?.position || "before-faq";
  const renderTemplate = isTemplateEnabled && templatePosition === position;

  // Guide does not have a configurable position in the types, default to "before-faq"
  const isGuideEnabled = Boolean(blocks.productGuide?.enabled);
  const renderGuide = isGuideEnabled && position === "before-faq";

  if (!renderBanner && !renderTemplate && !renderGuide) {
    return null;
  }

  return (
    <div className="space-y-6">
      {renderBanner && (
        <BlogProductBanner locale={post.locale} enabled={true} persona={post.persona} />
      )}
      {renderTemplate && (
        <BlogTemplateDownloadCta locale={post.locale} enabled={true} />
      )}
      {renderGuide && (
        <BlogProductGuide post={post} enabled={true} />
      )}
    </div>
  );
}
