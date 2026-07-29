"use client";

import type { BlogArticleMedia } from "@/content/blog/types";

interface BlogArticleCoverProps {
  media?: BlogArticleMedia;
  title: string;
}

export default function BlogArticleCover({ media, title }: BlogArticleCoverProps) {
  if (!media?.coverHorizontal) {
    return null;
  }

  return (
    <div className="w-full">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={media.coverHorizontal}
        alt={media.coverAlt || title}
        className="w-full rounded-xl object-cover aspect-[1200/630] border border-border shadow-sm"
        loading="eager"
        decoding="async"
      />
    </div>
  );
}
