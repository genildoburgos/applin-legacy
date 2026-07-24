export const BLOG_LOCALE_CONFIG = {
  "pt-BR": {
    routePrefix: "",
    hubPath: "/blog",
    hreflang: "pt-BR",
    openGraphLocale: "pt_BR",
    uiLocale: "pt",
    isDefault: true,
  },
  "en-US": {
    routePrefix: "/en",
    hubPath: "/en/blog",
    hreflang: "en",
    openGraphLocale: "en_US",
    uiLocale: "en",
    isDefault: false,
  },
  "es-ES": {
    routePrefix: "/es",
    hubPath: "/es/blog",
    hreflang: "es",
    openGraphLocale: "es_ES",
    uiLocale: "es",
    isDefault: false,
  },
} as const;

export const DEFAULT_BLOG_LOCALE = "pt-BR" as const satisfies BlogLocale;

export type BlogLocale = keyof typeof BLOG_LOCALE_CONFIG;
export type BlogHreflang = (typeof BLOG_LOCALE_CONFIG)[BlogLocale]["hreflang"];
export type BlogUiLocale = (typeof BLOG_LOCALE_CONFIG)[BlogLocale]["uiLocale"];

export const BLOG_LOCALES = Object.keys(BLOG_LOCALE_CONFIG) as BlogLocale[];

export const BLOG_ARTICLE_STATUSES = ["draft", "published"] as const;
export type BlogArticleStatus = (typeof BLOG_ARTICLE_STATUSES)[number];

export const BLOG_SEARCH_INTENTS = ["informational", "commercial-investigation"] as const;
export type BlogSearchIntent = (typeof BLOG_SEARCH_INTENTS)[number];

export const BLOG_CLUSTERS = {
  "ats-fundamentos": {
    "pt-BR": "ATS e fundamentos",
    "en-US": "ATS and fundamentals",
    "es-ES": "ATS y fundamentos",
  },
  "formatacao-legibilidade": {
    "pt-BR": "Formatação e legibilidade",
    "en-US": "Formatting and readability",
    "es-ES": "Formato y legibilidad",
  },
  "palavras-chave": {
    "pt-BR": "Palavras-chave",
    "en-US": "Keywords",
    "es-ES": "Palabras clave",
  },
  "plataformas-recrutamento": {
    "pt-BR": "Plataformas de recrutamento",
    "en-US": "Recruiting platforms",
    "es-ES": "Plataformas de reclutamiento",
  },
  carreira: {
    "pt-BR": "Carreira",
    "en-US": "Career",
    "es-ES": "Carrera",
  },
  "profissoes-oficios": {
    "pt-BR": "Profissões e ofícios",
    "en-US": "Professions and trades",
    "es-ES": "Profesiones y oficios",
  },
  "profissionais-50-plus": {
    "pt-BR": "Profissionais 50+",
    "en-US": "Professionals 50+",
    "es-ES": "Profesionales 50+",
  },
  "experiencia-informal-autonomo": {
    "pt-BR": "Experiência informal e trabalho autônomo",
    "en-US": "Informal experience and self-employment",
    "es-ES": "Experiencia informal y trabajo autónomo",
  },
  "retorno-mercado": {
    "pt-BR": "Retorno ao mercado",
    "en-US": "Returning to work",
    "es-ES": "Retorno al mercado",
  },
} as const satisfies Record<string, Record<BlogLocale, string>>;

export type BlogCluster = keyof typeof BLOG_CLUSTERS;

export const BLOG_COMMERCIAL_TARGETS = [
  "/canvas",
  "/curriculo-com-ia",
  "/curriculo-ats-gupy",
  "/curriculo-programador-junior",
  "/curriculo-para-estagio",
  "/curriculo-primeiro-emprego",
  "/curriculo-transicao-de-carreira",
  "/curriculo-em-ingles",
  "/lp/template-gratis",
] as const;

export type BlogCommercialTarget = (typeof BLOG_COMMERCIAL_TARGETS)[number];
export type BlogCommercialDestination = BlogCommercialTarget;

export const BLOG_TARGET_MARKETS = ["BR", "US", "CA", "ES", "LATAM", "INTL"] as const;
export type BlogTargetMarket = (typeof BLOG_TARGET_MARKETS)[number];

export const BLOG_EDITORIAL_SOURCES = ["legacy", "notion"] as const;
export type BlogEditorialSource = (typeof BLOG_EDITORIAL_SOURCES)[number];

export const BLOG_EDITORIAL_PRIORITIES = ["A", "B", "C"] as const;
export type BlogEditorialPriority = (typeof BLOG_EDITORIAL_PRIORITIES)[number];

export const BLOG_CONTENT_ROLES = ["pillar", "satellite"] as const;
export type BlogContentRole = (typeof BLOG_CONTENT_ROLES)[number];

export const BLOG_LOCALE_BASE_PATHS = {
  "pt-BR": BLOG_LOCALE_CONFIG["pt-BR"].hubPath,
  "en-US": BLOG_LOCALE_CONFIG["en-US"].hubPath,
  "es-ES": BLOG_LOCALE_CONFIG["es-ES"].hubPath,
} as const satisfies Record<BlogLocale, (typeof BLOG_LOCALE_CONFIG)[BlogLocale]["hubPath"]>;

