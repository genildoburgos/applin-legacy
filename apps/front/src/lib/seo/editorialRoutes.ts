const operationalPathPrefixes = [
  "/canvas",
  "/pedido",
  "/admin",
  "/feedback",
  "/unsubscribe",
  "/login",
  "/sign-in",
  "/sign-up",
  "/cadastro",
  "/senha",
  "/password",
  "/token",
  "/payment-return",
  "/retorno",
  "/lp",
] as const;

export function shouldHideEditorialLinksForPath(pathname: string): boolean {
  return operationalPathPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
