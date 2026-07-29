"use client";

import Image from "next/image";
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
      <Image
        src={media.coverHorizontal}
        alt={media.coverAlt || title}
        width={1200}
        height={630}
        sizes="(min-width: 1024px) 768px, calc(100vw - 48px)"
        priority
        className="w-full rounded-xl object-cover aspect-[1200/630] border border-border shadow-sm"
      />
    </div>
  );
}
