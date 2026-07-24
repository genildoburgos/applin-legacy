import Link from "next/link";
import type { BlogPost } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS, BLOG_LOCALES, getBlogHubPath, getBlogPostByArticleId, getBlogPostUrl } from "@/lib/seo/blog";

interface BlogLanguageSwitcherProps {
  post: BlogPost;
}

const localeLabels = {
  "pt-BR": "PT",
  "en-US": "EN",
  "es-ES": "ES",
} as const;

export default function BlogLanguageSwitcher({ post }: BlogLanguageSwitcherProps) {
  const labels = BLOG_LOCALE_HUB_LABELS[post.locale];

  return (
    <nav className="flex flex-wrap items-center gap-2 text-xs" aria-label={labels.languageVersions}>
      {BLOG_LOCALES.map((locale) => {
        const translation = getBlogPostByArticleId(post.articleId, locale);
        const isCurrent = locale === post.locale;
        const href = translation?.status === "published" ? getBlogPostUrl(translation) : getBlogHubPath(locale);
        const label = translation?.status === "published" ? localeLabels[locale] : `${localeLabels[locale]} (${BLOG_LOCALE_HUB_LABELS[locale].unavailable})`;

        return (
          <Link
            key={locale}
            href={href}
            aria-current={isCurrent ? "page" : undefined}
            className={`rounded-full border px-3 py-1 font-semibold transition ${
              isCurrent
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
