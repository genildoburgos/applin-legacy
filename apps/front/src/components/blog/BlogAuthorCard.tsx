"use client";

import { useState } from "react";
import { UserCheck } from "lucide-react";
import type { BlogLocale } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS } from "@/lib/seo/blog";

function LinkedinIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

interface BlogAuthorCardProps {
  authorName?: string;
  locale: BlogLocale;
}

export default function BlogAuthorCard({ authorName = "Genildo Burgos", locale }: BlogAuthorCardProps) {
  const [imageLoadFailed, setImageLoadFailed] = useState(false);
  const labels = BLOG_LOCALE_HUB_LABELS[locale];
  const photoUrl = "/testimonials/prova-applin/Genildo-Burgos-Analista-De-Automacao.png";
  const linkedinUrl = "https://www.linkedin.com/in/genildo-burgos/";

  return (
    <section className="border-t border-border pt-8" aria-label={labels.authorAbout}>
      <div className="flex items-start gap-4">
        {!imageLoadFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoUrl}
            alt={`${labels.authorPhotoAlt} ${authorName}`}
            className="h-12 w-12 shrink-0 rounded-full object-cover"
            loading="lazy"
            decoding="async"
            onError={() => setImageLoadFailed(true)}
          />
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border text-primary">
            <UserCheck className="h-6 w-6" />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-foreground">{authorName}</h3>
            {linkedinUrl && (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-[#0a66c2] transition-colors shrink-0"
                aria-label={`${labels.authorLinkedinAria} ${authorName}`}
              >
                <LinkedinIcon className="h-4 w-4" />
              </a>
            )}
          </div>
          <p className="text-xs font-medium text-muted-foreground">{labels.authorRole}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {labels.authorBio}
          </p>
        </div>
      </div>
    </section>
  );
}
