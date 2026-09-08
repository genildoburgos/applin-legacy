export const BLOG_LOCALE_CONFIG = {
  "pt-BR": {
    routePrefix: "",
    hubPath: "/blog",
    hreflang: "pt-BR",
    openGraphLocale: "pt_BR",
    uiLocale: "pt",
    isDefault: true,
  },
} as const;

export type BlogLocale = "pt-BR";

export type BlogArticleStatus = "draft" | "published";
export type BlogContentType = "article" | "news" | "guide";
export const DEFAULT_BLOG_CONTENT_TYPE: BlogContentType = "article";
export type BlogSearchIntent = "informational" | "commercial-investigation";
export type BlogCluster =
  | "ats-fundamentos"
  | "formatacao-legibilidade"
  | "palavras-chave"
  | "plataformas-recrutamento"
  | "carreira"
  | "profissoes-oficios"
  | "profissionais-50-plus"
  | "experiencia-informal-autonomo"
  | "retorno-mercado";
export type BlogCommercialTarget =
  | "/servicos";
export type BlogTargetMarket = "BR";
export type BlogEditorialSource = "internal" | "legacy";
export type BlogEditorialPriority = "A" | "B" | "C";
export type BlogContentRole = "pillar" | "satellite";
