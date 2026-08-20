export function resolveEditorialNavHref(navHref: string, currentPathname: string): string {
  if (navHref === "/") return "/";
  if (currentPathname === "/") return navHref;
  return `/${navHref}`;
}
