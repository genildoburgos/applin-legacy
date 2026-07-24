import type { BlogLocale } from "@/lib/seo/blog";

const localeMap = {
  "pt-BR": "pt-BR",
  "en-US": "en-US",
  "es-ES": "es-ES",
} satisfies Record<BlogLocale, string>;

export function formatBlogDate(date: string, locale: BlogLocale): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat(localeMap[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}
