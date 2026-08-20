export type UiLocale = "pt" | "en" | "es";
export interface BlogLanguageTarget { href: string; unavailable: boolean }
export interface BlogLanguageNavigation {
  currentLocale: "pt";
  targets: { pt: BlogLanguageTarget };
}

export function getBlogLanguageNavigation(pathname: string): BlogLanguageNavigation | undefined {
  if (pathname !== "/blog" && !pathname.startsWith("/blog/")) return undefined;
  return { currentLocale: "pt", targets: { pt: { href: "/", unavailable: false } } };
}
export function getBlogHubPathForUiLocale(_locale: UiLocale): string { return "/"; }
export function getBlogHubPathForI18nLanguage(_language: string | undefined): string { return "/"; }
