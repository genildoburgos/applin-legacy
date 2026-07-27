import type { MetadataRoute } from "next";

export type IndexableRoutePath =
  | "/"
  | "/curriculo-com-ia"
  | "/curriculo-ats-gupy"
  | "/curriculo-programador-junior"
  | "/curriculo-para-estagio"
  | "/curriculo-primeiro-emprego"
  | "/curriculo-transicao-de-carreira"
  | "/curriculo-em-ingles"
  | "/lp/template-gratis"
  | "/ajuda"
  | "/privacidade"
  | "/termos"
  | "/reembolso";

export type IndexableChangeFrequency = NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;

export interface IndexableStaticRoute {
  path: IndexableRoutePath;
  priority: number;
  changeFrequency: IndexableChangeFrequency;
  indexable: boolean;
}

export const knownRedirectPaths = [
  "/curriculos",
  "/curriculos/login",
  "/curriculos/cadastro",
  "/curriculos/esqueci-senha",
  "/curriculos/resetar-senha",
] as const;

export const nonIndexableOperationalRoutePrefixes = [
  "/admin",
  "/admin/login",
  "/canvas",
  "/canvas/resultado",
  "/pedido",
  "/feedback",
  "/unsubscribe",
] as const;

export const nonIndexableCampaignRoutes = [
  "/lp/instagram",
  "/lp/facebook",
  "/lp/google",
  "/lp/reddit",
  "/lp/linkedin",
  "/lp/whatsapp",
  "/lp/junior",
  "/lp/estagio",
  "/lp/gupy",
  "/lp/tech",
  "/lp/ingles",
  "/lp/primeiro-emprego",
  "/lp/transicao",
  "/lp/template-gratis-obrigado",
] as const;

export function isNonIndexableRoute(pathname: string): boolean {
  return (
    nonIndexableCampaignRoutes.includes(pathname as (typeof nonIndexableCampaignRoutes)[number]) ||
    nonIndexableOperationalRoutePrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)) ||
    knownRedirectPaths.includes(pathname as (typeof knownRedirectPaths)[number])
  );
}

export const indexableStaticRoutes = [
  { path: "/", priority: 1, changeFrequency: "weekly", indexable: true },
  { path: "/curriculo-com-ia", priority: 0.95, changeFrequency: "weekly", indexable: true },
  { path: "/curriculo-ats-gupy", priority: 0.85, changeFrequency: "weekly", indexable: true },
  { path: "/curriculo-programador-junior", priority: 0.85, changeFrequency: "weekly", indexable: true },
  { path: "/curriculo-para-estagio", priority: 0.85, changeFrequency: "weekly", indexable: true },
  { path: "/curriculo-primeiro-emprego", priority: 0.8, changeFrequency: "weekly", indexable: true },
  { path: "/curriculo-transicao-de-carreira", priority: 0.8, changeFrequency: "weekly", indexable: true },
  { path: "/curriculo-em-ingles", priority: 0.8, changeFrequency: "weekly", indexable: true },
  { path: "/lp/template-gratis", priority: 0.65, changeFrequency: "monthly", indexable: true },
  { path: "/ajuda", priority: 0.45, changeFrequency: "monthly", indexable: true },
  { path: "/privacidade", priority: 0.25, changeFrequency: "monthly", indexable: true },
  { path: "/termos", priority: 0.25, changeFrequency: "monthly", indexable: true },
  { path: "/reembolso", priority: 0.35, changeFrequency: "monthly", indexable: true },
] as const satisfies readonly IndexableStaticRoute[];
