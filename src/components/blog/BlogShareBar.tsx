"use client";

import { useState } from "react";
import { Check, Copy, MessageCircle, Share2 } from "lucide-react";
import type { BlogLocale } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS } from "@/lib/seo/blog";

function FacebookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M14 8h3V4h-3c-3.3 0-5 1.9-5 5v3H6v4h3v8h4v-8h3.2l.8-4H13V9c0-.7.3-1 1-1Z" />
    </svg>
  );
}

interface BlogShareBarProps {
  title: string;
  locale: BlogLocale;
  compact?: boolean;
}

export default function BlogShareBar({ title, locale, compact = false }: BlogShareBarProps) {
  const [copied, setCopied] = useState(false);
  const labels = BLOG_LOCALE_HUB_LABELS[locale];

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(window.location.href);
      } else {
        const input = document.createElement("textarea");
        input.value = window.location.href;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        input.remove();
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleShareFacebook = () => {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, "_blank", "noopener,noreferrer");
  };

  const handleShareWhatsApp = () => {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`${labels.shareText}: ${title}`);
    window.open(`https://api.whatsapp.com/send?text=${text}%20${url}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className={compact ? "flex items-center" : "border-t border-border pt-5"} aria-label={labels.share}>
      <div className={compact ? "sr-only" : "flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground"}>
        <Share2 className="h-4 w-4" />
        <span>{labels.share}</span>
      </div>

      <div className={compact ? "flex items-center gap-1" : "mt-3 flex flex-wrap items-center gap-2"}>
        <button
          type="button"
          onClick={handleCopyLink}
          className={compact ? `inline-flex h-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${copied ? "w-auto gap-1.5 px-3" : "w-8"}` : "inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground underline-offset-4 transition hover:text-foreground hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"}
          aria-label={copied ? labels.copied : labels.copyLink}
          title={copied ? labels.copied : labels.copyLink}
        >
          {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
          {(compact && copied) && <span className="text-xs font-semibold text-emerald-700">{labels.copied}</span>}
          {!compact && <span>{copied ? labels.copied : labels.copyLink}</span>}
        </button>

        <button
          type="button"
          onClick={handleShareFacebook}
          className={compact ? "blog-share-facebook inline-flex h-8 w-8 items-center justify-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary" : "inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground underline-offset-4 transition hover:text-foreground hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"}
          aria-label="Facebook"
          title="Facebook"
        >
          {compact ? <FacebookIcon className="h-4 w-4" /> : <span>Facebook</span>}
        </button>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          className={compact ? "blog-share-whatsapp inline-flex h-8 w-8 items-center justify-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary" : "inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground underline-offset-4 transition hover:text-foreground hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"}
          aria-label="WhatsApp"
          title="WhatsApp"
        >
          {compact ? <MessageCircle className="h-4 w-4" strokeWidth={2.25} /> : <span>WhatsApp</span>}
        </button>
      </div>
    </div>
  );
}
