import type { RouteUiLanguage } from './route-locale';

export type InstitutionalRouteId = 'home' | 'curriculo-com-ia' | 'precos' | 'modelos' | 'ajuda' | 'termos' | 'privacidade' | 'reembolso';
export interface RouteLocaleMapping { pt: string }

export const INSTITUTIONAL_ROUTE_MAP: Record<InstitutionalRouteId, RouteLocaleMapping> = {
  home: { pt: '/' },
  'curriculo-com-ia': { pt: '/curriculo-com-ia' },
  precos: { pt: '/precos' },
  modelos: { pt: '/modelos' },
  ajuda: { pt: '/ajuda' },
  termos: { pt: '/termos' },
  privacidade: { pt: '/privacidade' },
  reembolso: { pt: '/reembolso' },
};

export function getInstitutionalRouteAlternates(routeId: InstitutionalRouteId): Record<string, string> {
  const path = INSTITUTIONAL_ROUTE_MAP[routeId].pt;
  return { 'pt-BR': path, 'x-default': path };
}

export function findInstitutionalRouteByPath(pathname: string): { routeId: InstitutionalRouteId; locale: RouteUiLanguage } | null {
  const normalized = pathname.endsWith('/') && pathname !== '/' ? pathname.slice(0, -1) : pathname;
  for (const [routeId, mapping] of Object.entries(INSTITUTIONAL_ROUTE_MAP)) {
    if (mapping.pt === normalized) return { routeId: routeId as InstitutionalRouteId, locale: 'pt' };
  }
  return null;
}

export function getEquivalentInstitutionalRoute(pathname: string, _targetLocale: RouteUiLanguage): string | null {
  const found = findInstitutionalRouteByPath(pathname);
  return found ? INSTITUTIONAL_ROUTE_MAP[found.routeId].pt : null;
}

export function buildLocalizedInstitutionalUrl(currentPathname: string, currentSearch: string, _targetLocale: RouteUiLanguage): string | null {
  const pathname = getEquivalentInstitutionalRoute(currentPathname, 'pt');
  if (!pathname) return null;
  const params = new URLSearchParams(currentSearch.startsWith('?') ? currentSearch.slice(1) : currentSearch);
  const preserved = new URLSearchParams();
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'msclkid']) {
    const value = params.get(key);
    if (value) preserved.set(key, value);
  }
  const query = preserved.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function getInstitutionalRoutePath(routeId: InstitutionalRouteId, _locale: RouteUiLanguage): string {
  return INSTITUTIONAL_ROUTE_MAP[routeId].pt;
}

export function getLocalizedInstitutionalHref(currentPathname: string, routeId: InstitutionalRouteId): string {
  return getInstitutionalRoutePath(routeId, findInstitutionalRouteByPath(currentPathname)?.locale ?? 'pt');
}
