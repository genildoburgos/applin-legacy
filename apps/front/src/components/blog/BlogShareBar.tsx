"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import type { BlogLocale } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS } from "@/lib/seo/blog";

interface BlogShareBarProps {
  title: string;
  locale: BlogLocale;
}

export default function BlogShareBar({ title, locale }: BlogShareBarProps) {
  const [copied, setCopied] = useState(false);
  const labels = BLOG_LOCALE_HUB_LABELS[locale];

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleShareLinkedIn = () => {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, "_blank", "noopener,noreferrer");
  };

  const handleShareWhatsApp = () => {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`${labels.shareText}: ${title}`);
    window.open(`https://api.whatsapp.com/send?text=${text}%20${url}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="border-t border-border pt-5">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <Share2 className="h-4 w-4" />
        <span>{labels.share}</span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground underline-offset-4 transition hover:text-foreground hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5 text-muted-foreground" />}
          <span>{copied ? labels.copied : labels.copyLink}</span>
        </button>

        <button
          type="button"
          onClick={handleShareLinkedIn}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground underline-offset-4 transition hover:text-foreground hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span>LinkedIn</span>
        </button>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground underline-offset-4 transition hover:text-foreground hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span>WhatsApp</span>
        </button>
      </div>
    </div>
  );
}
