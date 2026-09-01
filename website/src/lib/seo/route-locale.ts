export type RouteHtmlLang = "pt-BR";
export type RouteUiLanguage = "pt";

export function getRouteHtmlLang(_pathname: string): RouteHtmlLang {
  return "pt-BR";
}

export function getRouteUiLanguage(_pathname: string): RouteUiLanguage {
  return "pt";
}

export function isBlogRoute(pathname: string): boolean {
  return pathname === "/blog" || pathname.startsWith("/blog/");
}

export function allowsStoredUiLanguage(pathname: string): boolean {
  return pathname === "/" || pathname.startsWith("/blog/");
}
