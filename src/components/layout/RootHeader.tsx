"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Search, ChevronRight } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { getInstitutionalRoutePath } from "@/lib/seo/institutional-routes";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";
import dynamic from "next/dynamic";
import { getWhatsAppUrl } from "@/lib/constants";
import { trackEvent } from "@/lib/analytics";
import BlogMegaMenu from "@/components/layout/BlogMegaMenu";
import { BLOG_NAVIGATION } from "@/content/blog/navigation";
import { getBlogBreadcrumb, getBlogPostBySlug } from "@/lib/seo/blog";

const SearchOverlay = dynamic(() => import("@/components/editorial/SearchOverlay"), { ssr: false });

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
  return (
    <a
      href={getWhatsAppUrl("header", "Ola! Gostaria de falar com a Applin pelo WhatsApp.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com a Applin no WhatsApp"
      onClick={() => {
        trackEvent("whatsapp_cta_clicked", { source: "header" });
        onClick?.();
      }}
      className={`inline-flex items-center justify-center rounded-md font-bold transition-all hover:brightness-110 active:scale-[0.97] ${className ?? ""}`}
      style={{ backgroundColor: COLORS.ctaBg, color: COLORS.ctaText }}
    >
      Falar no WhatsApp
    </a>
  );
}

function ServicesHeaderCTA({ className, onClick }: { className?: string; onClick?: () => void }) {
  return (
    <Link
      href="/servicos"
      onClick={onClick}
      className={`inline-flex items-center justify-center rounded-md border border-white/35 px-3 py-1.5 text-center text-xs font-bold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${className ?? ""}`}
    >
      Ver serviços
    </Link>
  );
}

interface RootHeaderProps {
  /** Selects the navigation/features that belong to the page context. */
  variant?: "landing" | "blog";
}

export default function RootHeader({ variant = "landing" }: RootHeaderProps = {}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { t } = useSafeTranslation();
  const pathname = usePathname();
  const routeLocale: RouteUiLanguage = "pt";
  const isBlog = variant === "blog";

  const homeHref = getInstitutionalRoutePath("home", routeLocale);
  const sectionHref = (section: string) => pathname === "/" ? `#${section}` : `/#${section}`;

  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  const isFeedbackPage = pathname === "/feedback" || pathname.startsWith("/feedback/");
  const isUnsubscribePage = pathname === "/unsubscribe" || pathname.startsWith("/unsubscribe/");
  const hideCTA = isAdminPage || isFeedbackPage || isUnsubscribePage;

  /* Main horizontal nav (desktop) */
  const navLinks: NavLink[] = isBlog
    ? [
        { href: "/blog", label: "Início" },
        ...BLOG_NAVIGATION.map(({ href, label }) => ({ href, label })),
      ]
    : [
        { href: sectionHref("como-funciona"), label: t("header.howItWorks") },
        { href: "/servicos", label: "Ver serviços" },
      ];

  const blogNavigation = isBlog ? BLOG_NAVIGATION : [];
  const currentBlogPost = isBlog && pathname.startsWith("/blog/")
    ? getBlogPostBySlug("pt-BR", pathname.slice("/blog/".length))
    : undefined;
  const activeBlogHref = isBlog
    ? pathname === "/blog"
      ? "/blog"
      : pathname.startsWith("/blog/")
        ? currentBlogPost
          ? getBlogBreadcrumb(currentBlogPost).href
          : pathname
        : pathname
    : "";

  /* Drawer sections for mobile (InfoMoney-style sidebar) */
  const drawerSections: { title?: string; links: NavLink[] }[] = [
    {
      title: isBlog ? "Blog" : undefined,
      links: isBlog
        ? [{ href: "/blog", label: "Início" }, ...blogNavigation.map(({ href, label }) => ({ href, label }))]
        : [
            { href: sectionHref("como-funciona"), label: "Como funciona" },
            { href: "/servicos", label: "Ver serviços" },
          ],
    },
    {
      title: "Institucional",
      links: [
        { href: getInstitutionalRoutePath("ajuda", routeLocale), label: "Ajuda" },
        { href: getInstitutionalRoutePath("termos", routeLocale), label: "Termos de Uso" },
        { href: getInstitutionalRoutePath("privacidade", routeLocale), label: "Privacidade" },
        { href: getInstitutionalRoutePath("reembolso", routeLocale), label: "Reembolso" },
        ...(isBlog ? [{ href: "/blog/politica-editorial", label: "Política editorial" }] : []),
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
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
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
                className="h-9 w-auto"
                style={{ color: COLORS.headerText }}
              />
            </Link>

            {isBlog && (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="hidden items-center gap-2 rounded px-3 py-1.5 text-[13px] font-medium transition-colors hover:bg-white/10 lg:flex"
                style={{ color: COLORS.headerText }}
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Buscar artigos
              </button>
            )}
          </div>

          {/* Center: Desktop Nav */}
          <nav className="hidden items-center gap-1 md:flex" aria-label={t("header.accountActions")}>
            {!isBlog && navLinks.map((link, index) => (
              <Link key={`${link.href}-${index}`} href={link.href} className="rounded px-3 py-1.5 text-[13px] font-medium transition-colors hover:bg-white/10" style={{ color: COLORS.headerText }} suppressHydrationWarning>{link.label}</Link>
            ))}
          </nav>

          {/* Right: CTA */}
          <div className="flex items-center gap-3">
            {!hideCTA && (
              <>
                <ServicesHeaderCTA />
                <HeaderCTA className="px-3 py-1.5 text-center text-xs sm:px-4 sm:py-1.5 sm:text-[13px]" />
              </>
            )}
          </div>
        </div>
        {isBlog && <BlogMegaMenu sections={blogNavigation} activeHref={activeBlogHref} />}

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
        <div className="flex h-16 items-center justify-between px-4 border-b border-white/10">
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

        {isBlog && (
          <div className="px-4 py-3 border-b border-white/10">
            <button
              type="button"
              onClick={() => { closeDrawer(); setSearchOpen(true); }}
              className="flex w-full items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-left transition-colors hover:bg-white/15"
              style={{ color: COLORS.headerText }}
            >
              <Search className="h-4 w-4 opacity-70" aria-hidden="true" />
              <span className="text-sm opacity-70">Buscar artigos</span>
            </button>
          </div>
        )}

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
                      aria-current={isBlog && activeBlogHref === link.href ? "page" : undefined}
                      className={`flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-white/10 ${isBlog && activeBlogHref === link.href ? "bg-white/10" : ""}`}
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
            <ServicesHeaderCTA className="mb-2 w-full py-3 text-[14px]" onClick={closeDrawer} />
            <HeaderCTA className="w-full justify-center px-4 py-3 text-[14px]" onClick={closeDrawer} />
          </div>
        )}
      </aside>
      {isBlog && <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />}
    </>
  );
}
