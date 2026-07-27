import type { RouteUiLanguage } from "./route-locale";

export type InstitutionalRouteId =
  | "home"
  | "curriculo-com-ia"
  | "curriculo-ats-gupy"
  | "curriculo-programador-junior"
  | "curriculo-para-estagio"
  | "curriculo-primeiro-emprego"
  | "curriculo-transicao-de-carreira"
  | "curriculo-em-ingles"
  | "precos"
  | "modelos"
  | "ajuda";

export interface RouteLocaleMapping {
  pt: string;
  en: string;
  es: string;
}

export const INSTITUTIONAL_ROUTE_MAP: Record<InstitutionalRouteId, RouteLocaleMapping> = {
  home: {
    pt: "/",
    en: "/en",
    es: "/es",
  },
  "curriculo-com-ia": {
    pt: "/curriculo-com-ia",
    en: "/en/ai-resume-builder",
    es: "/es/creador-curriculum-ia",
  },
  "curriculo-ats-gupy": {
    pt: "/curriculo-ats-gupy",
    en: "/en/ats-resume-checker",
    es: "/es/curriculum-ats-evaluador",
  },
  "curriculo-programador-junior": {
    pt: "/curriculo-programador-junior",
    en: "/en/junior-developer-resume",
    es: "/es/curriculum-programador-junior",
  },
  "curriculo-para-estagio": {
    pt: "/curriculo-para-estagio",
    en: "/en/internship-resume-guide",
    es: "/es/curriculum-para-pasantia",
  },
  "curriculo-primeiro-emprego": {
    pt: "/curriculo-primeiro-emprego",
    en: "/en/first-job-resume-guide",
    es: "/es/curriculum-primer-empleo",
  },
  "curriculo-transicao-de-carreira": {
    pt: "/curriculo-transicao-de-carreira",
    en: "/en/career-change-resume",
    es: "/es/cambio-de-carrera-curriculum",
  },
  "curriculo-em-ingles": {
    pt: "/curriculo-em-ingles",
    en: "/en/english-resume-guide",
    es: "/es/curriculum-en-ingles",
  },
  precos: {
    pt: "/precos",
    en: "/en/pricing",
    es: "/es/precios",
  },
  modelos: {
    pt: "/modelos",
    en: "/en/templates",
    es: "/es/plantillas",
  },
  ajuda: {
    pt: "/ajuda",
    en: "/en/help",
    es: "/es/ayuda",
  },
};

export function getInstitutionalRouteAlternates(routeId: InstitutionalRouteId): Record<string, string> {
  const map = INSTITUTIONAL_ROUTE_MAP[routeId];
  return {
    "pt-BR": map.pt,
    "en-US": map.en,
    "es-ES": map.es,
    "x-default": map.en,
  };
}

export function findInstitutionalRouteByPath(pathname: string): { routeId: InstitutionalRouteId; locale: RouteUiLanguage } | null {
  const normalizedPath = pathname.endsWith("/") && pathname !== "/" ? pathname.slice(0, -1) : pathname;

  for (const [id, mapping] of Object.entries(INSTITUTIONAL_ROUTE_MAP)) {
    const routeId = id as InstitutionalRouteId;
    if (mapping.pt === normalizedPath) return { routeId, locale: "pt" };
    if (mapping.en === normalizedPath) return { routeId, locale: "en" };
    if (mapping.es === normalizedPath) return { routeId, locale: "es" };
  }

  return null;
}

export function getEquivalentInstitutionalRoute(pathname: string, targetLocale: RouteUiLanguage): string | null {
  const found = findInstitutionalRouteByPath(pathname);
  if (!found) return null;
  return INSTITUTIONAL_ROUTE_MAP[found.routeId][targetLocale];
}
