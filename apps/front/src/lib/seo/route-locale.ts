export type RouteHtmlLang = "pt-BR" | "en-US" | "es-ES";

export function getRouteHtmlLang(pathname: string): RouteHtmlLang {
  if (pathname === "/en" || pathname.startsWith("/en/")) return "en-US";
  if (pathname === "/es" || pathname.startsWith("/es/")) return "es-ES";
  return "pt-BR";
}
