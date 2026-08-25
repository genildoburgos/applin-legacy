import { BLOG_ARTICLES } from "../../content/blog/registry.generated";
import type { BlogArticleTranslation } from "../../content/blog/types";

export interface SeoRedirect {
  source: string;
  destination: string;
  statusCode: 301;
  basePath?: false;
}

export const STATIC_SEO_REDIRECTS: readonly SeoRedirect[] = [
  { source: "/blog", destination: "/", statusCode: 301 },
  { source: "/precos", destination: "https://services.applin.com.br/servicos", statusCode: 301, basePath: false },
  { source: "/curriculo-com-ia", destination: "/blog/curriculo-com-ia", statusCode: 301 },
  { source: "/modelos", destination: "/blog/curriculo-simples-pronto", statusCode: 301 },
  { source: "/lp/template-gratis", destination: "/blog/curriculo-com-ia", statusCode: 301 },
  { source: "/lp/template-gratis-obrigado", destination: "/blog/curriculo-com-ia", statusCode: 301 },
  { source: "/blog/como-usar-ia-para-fazer-curriculo", destination: "/blog/curriculo-com-ia", statusCode: 301 },
  { source: "/blog/como-fazer-curriculo-simples-e-profissional", destination: "/blog/curriculo-simples-pronto", statusCode: 301 },
];

export function generateInternationalRedirects(): SeoRedirect[] {
  return BLOG_ARTICLES.flatMap((article) => {
    const translations = article.translations as Partial<
      Record<"pt-BR" | "en-US" | "es-ES", BlogArticleTranslation>
    >;
    const pt = translations["pt-BR"];
    if (!pt || pt.status !== "published") return [];

    return (["en-US", "es-ES"] as const).flatMap((locale) => {
      const translation = translations[locale];
      if (!translation) return [];
      const prefix = locale === "en-US" ? "en" : "es";
      return [{
        source: `/${prefix}/blog/${translation.slug}`,
        destination: `/blog/${pt.slug}`,
        statusCode: 301 as const,
      }];
    });
  });
}

export function getSeoRedirects(): SeoRedirect[] {
  return [...STATIC_SEO_REDIRECTS, ...generateInternationalRedirects()];
}
