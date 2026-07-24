export type ServerHtmlLang = "pt-BR" | "en-US" | "es-ES";

export function getServerHtmlLang(pathname: string): ServerHtmlLang {
  if (pathname === "/en" || pathname.startsWith("/en/")) return "en-US";
  if (pathname === "/es" || pathname.startsWith("/es/")) return "es-ES";
  return "pt-BR";
}
