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
  return (
    pathname === "/canvas" ||
    pathname.startsWith("/canvas/") ||
    pathname === "/pedido" ||
    pathname.startsWith("/pedido/") ||
    pathname === "/feedback" ||
    pathname.startsWith("/feedback/") ||
    pathname === "/unsubscribe" ||
    pathname.startsWith("/unsubscribe/")
  );
}
