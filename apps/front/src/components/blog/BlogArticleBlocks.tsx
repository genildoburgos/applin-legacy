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
  const blocks = post.blocks;
  if (!blocks) {
    return null;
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
        <BlogProductBanner locale={post.locale} enabled={true} />
      )}
      {renderTemplate && (
        <BlogTemplateDownloadCta locale={post.locale} enabled={true} />
      )}
      {renderGuide && (
        <BlogProductGuide locale={post.locale} enabled={true} />
      )}
    </div>
  );
}
