import type { RouteUiLanguage } from './route-locale';

export type InstitutionalRouteId = 'home' | 'ajuda' | 'termos' | 'privacidade' | 'reembolso';
export interface RouteLocaleMapping { pt: string }

export const INSTITUTIONAL_ROUTE_MAP: Record<InstitutionalRouteId, RouteLocaleMapping> = {
  home: { pt: '/' },
  ajuda: { pt: '/ajuda' },
  termos: { pt: '/termos' },
  privacidade: { pt: '/privacidade' },
  reembolso: { pt: '/reembolso' },
};

function findInstitutionalRouteByPath(pathname: string): { routeId: InstitutionalRouteId; locale: RouteUiLanguage } | null {
  const normalized = pathname.endsWith('/') && pathname !== '/' ? pathname.slice(0, -1) : pathname;
  for (const [routeId, mapping] of Object.entries(INSTITUTIONAL_ROUTE_MAP)) {
    if (mapping.pt === normalized) return { routeId: routeId as InstitutionalRouteId, locale: 'pt' };
  }
  return null;
}

export function getInstitutionalRoutePath(routeId: InstitutionalRouteId, _locale: RouteUiLanguage): string {
  return INSTITUTIONAL_ROUTE_MAP[routeId].pt;
}

export function getLocalizedInstitutionalHref(currentPathname: string, routeId: InstitutionalRouteId): string {
  return getInstitutionalRoutePath(routeId, findInstitutionalRouteByPath(currentPathname)?.locale ?? 'pt');
}
