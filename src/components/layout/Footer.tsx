"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { getWhatsAppUrl } from "@/lib/constants";
import { shouldHideEditorialLinksForPath } from "@/lib/seo/editorialRoutes";
import { getInstitutionalRoutePath } from "@/lib/seo/institutional-routes";

/* ─── Color Tokens ─── */
const COLORS = {
  footerBg: "var(--footer-bg)",
  footerText: "var(--footer-text)",
  footerMuted: "var(--footer-muted)",
  footerBorder: "var(--footer-border)",
} as const;

/* ─── Social Icons ─── */
const InstagramIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
  </svg>
);

const YoutubeIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17z" />
    <polygon points="10 15 15 12 10 9" />
  </svg>
);

const FacebookIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

/* ─── Footer Column Type ─── */
interface FooterColumn {
  title: string;
  links: { label: string; href: string; external?: boolean }[];
}

export interface FooterProps {
  hideCTA?: boolean;
  hideEditorialLinks?: boolean;
}

export default function Footer({ hideEditorialLinks = false }: FooterProps) {
  const { t } = useSafeTranslation();
  const pathname = usePathname();
  const shouldHideEditorialLinks = hideEditorialLinks || shouldHideEditorialLinksForPath(pathname);
  const routeLocale = "pt" as const;

  const blogHref = "/blog";
  const helpHref = getInstitutionalRoutePath("ajuda", routeLocale);
  const termsHref = getInstitutionalRoutePath("termos", routeLocale);
  const privacyHref = getInstitutionalRoutePath("privacidade", routeLocale);
  const refundHref = getInstitutionalRoutePath("reembolso", routeLocale);
  const sectionHref = (section: string) => pathname === "/" ? `#${section}` : `/#${section}`;

  const columns: FooterColumn[] = [
    {
      title: "Applin",
      links: [
        { label: "Criar Currículo", href: "/" },
        ...(!shouldHideEditorialLinks ? [{ label: "Blog", href: blogHref }, { label: "Política editorial", href: "/blog/politica-editorial" }] : []),
        { label: "Preços", href: sectionHref("servicos") },
        { label: "Como funciona", href: sectionHref("como-funciona") },
      ],
    },
    {
      title: "Suporte",
      links: [
        { label: "Central de Ajuda", href: helpHref },
        { label: "Falar pelo WhatsApp", href: getWhatsAppUrl("footer"), external: true },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Termos de Uso", href: termsHref },
        { label: "Política de Privacidade", href: privacyHref },
        { label: "Política de Reembolso", href: refundHref },
      ],
    },
    {
      title: "Redes Sociais",
      links: [
        { label: "LinkedIn", href: "https://www.linkedin.com/company/applin-ia", external: true },
        { label: "Instagram", href: "https://www.instagram.com/applin.ia/", external: true },
        { label: "TikTok", href: "https://www.tiktok.com/@applin.ia", external: true },
        { label: "YouTube", href: "https://www.youtube.com/@applin_ia", external: true },
        { label: "Facebook", href: "https://www.facebook.com/applin.ia/", external: true },
      ],
    },
  ];

  const socialLinks = [
    { icon: InstagramIcon, href: "https://www.instagram.com/applin.ia/", label: "Instagram" },
    { icon: FacebookIcon, href: "https://www.facebook.com/applin.ia/", label: "Facebook" },
    { icon: LinkedinIcon, href: "https://www.linkedin.com/company/applin-ia", label: "LinkedIn" },
    { icon: TikTokIcon, href: "https://www.tiktok.com/@applin.ia", label: "TikTok" },
    { icon: YoutubeIcon, href: "https://www.youtube.com/@applin_ia", label: "YouTube" },
  ];

  return (
    <footer style={{ backgroundColor: COLORS.footerBg, color: COLORS.footerText }}>
      {/* ─── Columns Grid (InfoMoney-style) ─── */}
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4">
          {columns.map((col) => (
            <div key={col.title}>
              <h3
                className="mb-4 text-sm font-bold"
                style={{ color: COLORS.footerText }}
              >
                {col.title}
              </h3>
              <ul className="space-y-2.5">
                {col.links.map((link) => {
                  const linkProps = link.external
                    ? { target: "_blank" as const, rel: "noopener noreferrer" }
                    : {};
                  return (
                    <li key={link.label}>
                      {link.external ? (
                        <a
                          href={link.href}
                          {...linkProps}
                          className="text-sm transition-colors hover:underline"
                          style={{ color: COLORS.footerMuted }}
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="text-sm transition-colors hover:underline"
                          style={{ color: COLORS.footerMuted }}
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* ─── Bottom Bar (logo + social icons + copyright) ─── */}
      <div
        className="border-t"
        style={{ borderColor: COLORS.footerBorder }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-6 sm:px-6 md:flex-row md:justify-between lg:px-8">
          {/* Logo */}
          <Logo
            variant="applin"
            locale={routeLocale}
            className="h-7 w-auto"
            style={{ color: COLORS.footerText }}
          />

          {/* Social Icons Row */}
          <div className="flex items-center gap-4">
            {socialLinks.map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="rounded-full p-1.5 transition-colors hover:bg-white/10"
                style={{ color: COLORS.footerMuted }}
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>

          {/* Copyright */}
          <p className="text-xs text-center md:text-right" style={{ color: COLORS.footerMuted }}>
            {t("footer.rights")}
          </p>
        </div>
      </div>
    </footer>
  );
}
