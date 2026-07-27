export type RouteHtmlLang = "pt-BR" | "en-US" | "es-ES";
export type RouteUiLanguage = "pt" | "en" | "es";

export const APPLIN_PATHNAME_HEADER = "x-applin-pathname";

export function getRouteHtmlLang(pathname: string): RouteHtmlLang {
  if (pathname === "/en" || pathname.startsWith("/en/")) return "en-US";
  if (pathname === "/es" || pathname.startsWith("/es/")) return "es-ES";
  return "pt-BR";
}

export function getRouteUiLanguage(pathname: string): RouteUiLanguage {
  const htmlLang = getRouteHtmlLang(pathname);

  if (htmlLang === "en-US") return "en";
  if (htmlLang === "es-ES") return "es";
  return "pt";
}

export function isBlogRoute(pathname: string): boolean {
  return pathname === "/blog" || pathname.startsWith("/blog/") || pathname === "/en/blog" || pathname.startsWith("/en/blog/") || pathname === "/es/blog" || pathname.startsWith("/es/blog/");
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
