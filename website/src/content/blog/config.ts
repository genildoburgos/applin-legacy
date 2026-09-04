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
  | "/canvas"
  | "/curriculo-com-ia"
  | "/curriculo-ats-gupy"
  | "/curriculo-programador-junior"
  | "/curriculo-para-estagio"
  | "/curriculo-primeiro-emprego"
  | "/curriculo-transicao-de-carreira"
  | "/curriculo-em-ingles";
export type BlogTargetMarket = "BR" | "US" | "CA" | "ES" | "LATAM" | "INTL";
export type BlogEditorialSource = "legacy" | "notion";
export type BlogEditorialPriority = "A" | "B" | "C";
export type BlogContentRole = "pillar" | "satellite";
