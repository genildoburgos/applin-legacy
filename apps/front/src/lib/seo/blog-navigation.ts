import type { BlogLocale } from "@/lib/seo/blog";
import { BLOG_LOCALES, getBlogHubPath, getBlogPostByArticleId, getBlogPostBySlug, getBlogPostUrl } from "@/lib/seo/blog";

export type UiLocale = "pt" | "en" | "es";

export interface BlogLanguageTarget {
  href: string;
  unavailable: boolean;
}

export interface BlogLanguageNavigation {
  currentLocale: UiLocale;
  targets: Record<UiLocale, BlogLanguageTarget>;
}

const blogLocaleByUiLocale = {
  pt: "pt-BR",
  en: "en-US",
  es: "es-ES",
} as const satisfies Record<UiLocale, BlogLocale>;

const uiLocaleByBlogLocale = {
  "pt-BR": "pt",
  "en-US": "en",
  "es-ES": "es",
} as const satisfies Record<BlogLocale, UiLocale>;

function getBlogLocaleFromPathname(pathname: string): BlogLocale | undefined {
  if (pathname === "/blog" || pathname.startsWith("/blog/")) return "pt-BR";
  if (pathname === "/en/blog" || pathname.startsWith("/en/blog/")) return "en-US";
  if (pathname === "/es/blog" || pathname.startsWith("/es/blog/")) return "es-ES";
  return undefined;
}

function getBlogSlugFromPathname(pathname: string, locale: BlogLocale): string | undefined {
  const hubPath = getBlogHubPath(locale);
  if (pathname === hubPath) return undefined;
  if (!pathname.startsWith(`${hubPath}/`)) return undefined;
  const slug = pathname.slice(hubPath.length + 1).split("/")[0];
  return slug || undefined;
}

function buildHubTargets(): Record<UiLocale, BlogLanguageTarget> {
  return {
    pt: { href: getBlogHubPath("pt-BR"), unavailable: false },
    en: { href: getBlogHubPath("en-US"), unavailable: false },
    es: { href: getBlogHubPath("es-ES"), unavailable: false },
  };
}

export function getBlogLanguageNavigation(pathname: string): BlogLanguageNavigation | undefined {
  const currentBlogLocale = getBlogLocaleFromPathname(pathname);

  if (!currentBlogLocale) {
    return undefined;
  }

  const currentLocale = uiLocaleByBlogLocale[currentBlogLocale];
  const currentSlug = getBlogSlugFromPathname(pathname, currentBlogLocale);

  if (!currentSlug) {
    return {
      currentLocale,
      targets: buildHubTargets(),
    };
  }

  const currentPost = getBlogPostBySlug(currentBlogLocale, currentSlug);

  if (!currentPost || currentPost.status !== "published") {
    return {
      currentLocale,
      targets: buildHubTargets(),
    };
  }

  const targets = Object.fromEntries(
    BLOG_LOCALES.map((locale) => {
      const uiLocale = uiLocaleByBlogLocale[locale];
      const translation = getBlogPostByArticleId(currentPost.articleId, locale);

      if (translation?.status === "published") {
        return [uiLocale, { href: getBlogPostUrl(translation), unavailable: false }];
      }

      return [uiLocale, { href: getBlogHubPath(locale), unavailable: true }];
    }),
  ) as Record<UiLocale, BlogLanguageTarget>;

  return {
    currentLocale,
    targets,
  };
}

export function getBlogHubPathForUiLocale(locale: UiLocale): string {
  return getBlogHubPath(blogLocaleByUiLocale[locale]);
}

export function getBlogHubPathForI18nLanguage(language: string | undefined): string {
  if (language === "en" || language?.startsWith("en-")) return getBlogHubPathForUiLocale("en");
  if (language === "es" || language?.startsWith("es-")) return getBlogHubPathForUiLocale("es");
  return getBlogHubPathForUiLocale("pt");
}
