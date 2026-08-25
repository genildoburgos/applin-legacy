"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Search, ChevronRight } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useUtmParams } from "@/hooks/useUtmParams";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { getBlogHubPathForUiLocale } from "@/lib/seo/blog-navigation";
import { getInstitutionalRoutePath } from "@/lib/seo/institutional-routes";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";

/* ─── Color Tokens (InfoMoney-style palette for Applin) ─── */
const COLORS = {
  headerBg: "var(--header-bg)",
  headerText: "var(--header-text)",
  ctaBg: "var(--cta-bg)",
  ctaText: "var(--cta-text)",
  footerBg: "var(--footer-bg)",
  footerText: "var(--footer-text)",
} as const;

/* ─── Nav Links ─── */
interface NavLink {
  href: string;
  label: string;
}

function HeaderCTA({ className, onClick }: { className?: string; onClick?: () => void }) {
  const { buildCanvasUrl } = useUtmParams();
  const { t } = useSafeTranslation();
  return (
    <Link
      href={buildCanvasUrl()}
      onClick={onClick}
      className={`inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-bold transition-all hover:brightness-110 active:scale-[0.97] ${className ?? ""}`}
      style={{ backgroundColor: COLORS.ctaBg, color: COLORS.ctaText }}
      suppressHydrationWarning
    >
      {t("header.cta")}
    </Link>
  );
}

interface RootHeaderProps {
  /** Kept for backward compat — does not affect the new fixed nav. */
  activeSections?: string[];
}

export default function RootHeader(_props?: RootHeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { t } = useSafeTranslation();
  const pathname = usePathname();
  const routeLocale: RouteUiLanguage = "pt";

  const blogHref = getBlogHubPathForUiLocale(routeLocale);
  const homeHref = getInstitutionalRoutePath("home", routeLocale);

  const isCanvasPage = pathname === "/canvas" || pathname.startsWith("/canvas/");
  const isPedidoPage = pathname === "/pedido" || pathname.startsWith("/pedido/");
  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  const isFeedbackPage = pathname === "/feedback" || pathname.startsWith("/feedback/");
  const isUnsubscribePage = pathname === "/unsubscribe" || pathname.startsWith("/unsubscribe/");
  const hideCTA = isCanvasPage || isPedidoPage || isAdminPage || isFeedbackPage || isUnsubscribePage;

  /* Main horizontal nav (desktop) */
  const navLinks: NavLink[] = [
    { href: homeHref, label: "Início" },
    { href: blogHref, label: t("header.blog") },
    { href: "#como-funciona", label: t("header.howItWorks") },
    { href: "#precos", label: t("header.pricing") },
    { href: "#faq", label: t("header.faq") },
    { href: getInstitutionalRoutePath("ajuda", routeLocale), label: t("header.help") },
  ];

  /* Drawer sections for mobile (InfoMoney-style sidebar) */
  const drawerSections: { title?: string; links: NavLink[] }[] = [
    {
      links: [
        { href: homeHref, label: "Início" },
        { href: blogHref, label: "Blog" },
        { href: "#como-funciona", label: "Como funciona" },
        { href: "#precos", label: "Preços" },
        { href: "#faq", label: "Perguntas Frequentes" },
      ],
    },
    {
      title: "Institucional",
      links: [
        { href: getInstitutionalRoutePath("ajuda", routeLocale), label: "Ajuda" },
        { href: getInstitutionalRoutePath("termos", routeLocale), label: "Termos de Uso" },
        { href: getInstitutionalRoutePath("privacidade", routeLocale), label: "Privacidade" },
        { href: getInstitutionalRoutePath("reembolso", routeLocale), label: "Reembolso" },
      ],
    },
  ];

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [drawerOpen]);

  return (
    <>
      {/* ─── Top Header Bar ─── */}
      <header
        className="sticky top-0 z-50 w-full shadow-md"
        style={{ backgroundColor: COLORS.headerBg }}
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Hamburger + Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawerOpen(!drawerOpen)}
              className="p-1.5 transition-colors hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded md:hidden"
              aria-label={drawerOpen ? t("header.closeMenu") : t("header.openMenu")}
              aria-expanded={drawerOpen}
              style={{ color: COLORS.headerText }}
            >
              {drawerOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>

            <Link href={homeHref} aria-label={t("header.homeLabel")} className="flex items-center">
              <Logo
                variant="applin"
                locale={routeLocale}
                className="h-8 w-auto"
                style={{ color: COLORS.headerText }}
              />
            </Link>
          </div>

          {/* Center: Desktop Nav */}
          <nav className="hidden items-center gap-1 md:flex" aria-label={t("header.accountActions")}>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded px-3 py-1.5 text-[13px] font-medium transition-colors hover:bg-white/10"
                style={{ color: COLORS.headerText }}
                suppressHydrationWarning
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right: CTA */}
          <div className="flex items-center gap-3">
            {!hideCTA && (
              <Suspense
                fallback={
                  <Link
                    href="https://services.applin.com.br/servicos"
                    className="inline-flex items-center rounded-md px-4 py-2 text-sm font-bold"
                    style={{ backgroundColor: COLORS.ctaBg, color: COLORS.ctaText }}
                  >
                    {t("header.cta")}
                  </Link>
                }
              >
                <HeaderCTA className="hidden sm:inline-flex" />
                <HeaderCTA className="sm:hidden text-xs px-3 py-1.5" />
              </Suspense>
            )}
          </div>
        </div>

        {/* ─── Bottom Nav (Desktop — secondary underline style like InfoMoney) ─── */}
        {/* Keeping it minimal: single bar with main nav above is enough for Applin. */}
      </header>

      {/* ─── Mobile Drawer Overlay ─── */}
      <div
        className={`fixed inset-0 z-60 bg-black/60 transition-opacity duration-200 md:hidden ${drawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        aria-hidden="true"
        onClick={closeDrawer}
      />

      {/* ─── Mobile Drawer (Left side, InfoMoney-style) ─── */}
      <aside
        className={`fixed left-0 top-0 z-70 flex h-full w-[80%] max-w-xs flex-col overflow-y-auto transition-transform duration-300 ease-out md:hidden ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}
        style={{ backgroundColor: COLORS.headerBg }}
        aria-label="Menu lateral"
      >
        {/* Drawer Header */}
        <div className="flex h-14 items-center justify-between px-4 border-b border-white/10">
          <Logo variant="applin" locale={routeLocale} className="h-7 w-auto" style={{ color: COLORS.headerText }} />
          <button
            onClick={closeDrawer}
            className="p-1.5 rounded hover:bg-white/10 transition-colors"
            aria-label={t("header.closeMenu")}
            style={{ color: COLORS.headerText }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search Bar (visual, InfoMoney-style) */}
        <div className="px-4 py-3 border-b border-white/10">
          <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-2">
            <Search className="h-4 w-4 text-white/60" />
            <span className="text-sm text-white/50">Buscar no Applin</span>
          </div>
        </div>

        {/* Drawer Sections */}
        <nav className="flex-1 px-4 py-4 space-y-6">
          {drawerSections.map((section, i) => (
            <div key={i}>
              {section.title && (
                <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-white/40">
                  {section.title}
                </h3>
              )}
              <ul className="space-y-1">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={closeDrawer}
                      className="flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-white/10"
                      style={{ color: COLORS.headerText }}
                    >
                      {link.label}
                      <ChevronRight className="h-4 w-4 text-white/30" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Drawer CTA */}
        {!hideCTA && (
          <div className="px-4 pb-6 pt-2 border-t border-white/10">
            <Suspense
              fallback={
                <Link
                    href="https://services.applin.com.br/servicos"
                  className="flex w-full items-center justify-center rounded-md py-3 text-sm font-bold"
                  style={{ backgroundColor: COLORS.ctaBg, color: COLORS.ctaText }}
                >
                  {t("header.cta")}
                </Link>
              }
            >
              <HeaderCTA className="w-full justify-center py-3" onClick={closeDrawer} />
            </Suspense>
          </div>
        )}
      </aside>
    </>
  );
}
