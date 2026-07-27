'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { Check, ArrowRight } from "lucide-react";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { useSupportChannel } from "@/hooks/useSupportChannel";
import { shouldHideEditorialLinksForPath } from "@/lib/seo/editorialRoutes";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { getBlogHubPathForUiLocale, getBlogLanguageNavigation } from "@/lib/seo/blog-navigation";
import { allowsStoredUiLanguage } from "@/lib/seo/route-locale";
import {
  findInstitutionalRouteByPath,
  getInstitutionalRoutePath,
} from "@/lib/seo/institutional-routes";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";

const FacebookIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
  </svg>
);

const YoutubeIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17z" />
    <polygon points="10 15 15 12 10 9" />
  </svg>
);

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);



export interface FooterProps {
  hideCTA?: boolean;
  hideEditorialLinks?: boolean;
}

export default function Footer({ hideCTA = false, hideEditorialLinks = false }: FooterProps) {
  const { t: safeT, i18n } = useSafeTranslation();
  const pathname = usePathname();
  const shouldHideEditorialLinks = hideEditorialLinks || shouldHideEditorialLinksForPath(pathname);
  const institutionalRoute = findInstitutionalRouteByPath(pathname);
  const routeLocale: RouteUiLanguage =
    institutionalRoute?.locale ?? (pathname.startsWith("/en") ? "en" : pathname.startsWith("/es") ? "es" : "pt");
  const support = useSupportChannel(routeLocale);
  const t = (key: string) => i18n.getFixedT(routeLocale)(key, { defaultValue: safeT(key) });
  const blogLanguageNavigation = getBlogLanguageNavigation(pathname);
  const showLanguageSwitcher = Boolean(blogLanguageNavigation) || Boolean(institutionalRoute) || allowsStoredUiLanguage(pathname);
  const blogHref = blogLanguageNavigation
    ? blogLanguageNavigation.targets[blogLanguageNavigation.currentLocale].href
    : getBlogHubPathForUiLocale(routeLocale);
  const freeTemplateHref = getInstitutionalRoutePath("template-gratis", routeLocale);
  const helpHref = getInstitutionalRoutePath("ajuda", routeLocale);
  const termsHref = getInstitutionalRoutePath("termos", routeLocale);
  const privacyHref = getInstitutionalRoutePath("privacidade", routeLocale);
  const refundHref = getInstitutionalRoutePath("reembolso", routeLocale);

  return (
    <footer className="border-t border-border/60 bg-background/40 pb-12 pt-16 text-muted-foreground backdrop-blur-sm">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* CTA Section at the Top */}
        {!hideCTA && (
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8 pb-16 border-b border-border/30">
            <div className="max-w-2xl text-left">
              <h2 className="text-2xl font-bold text-foreground sm:text-3xl tracking-tight">
                {t('footer.ctaTitle')}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-muted-foreground/80 leading-relaxed max-w-xl">
                {t('footer.ctaDesc')}
              </p>
              {/* Trust Badges */}
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground/70">
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-primary" /> {t('footer.optimizedAts')}
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-primary" /> {t('footer.ai')}
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-primary" /> {t('footer.secure')}
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-primary" /> {t('footer.resumesCreated')}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-center gap-2 w-full md:w-auto">
              <Link 
                href="/canvas" 
                className="inline-flex h-14 w-full md:w-auto min-w-[240px] items-center justify-center gap-2 rounded-full bg-primary px-8 text-base font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:bg-primary/95 hover:scale-[1.01] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary"
              >
                {t('footer.ctaBtn')} <ArrowRight className="h-4 w-4" />
              </Link>
              <span className="text-xs text-muted-foreground/60 text-center">
                {t('footer.noCreditCard')}
              </span>
            </div>
          </div>
        )}

        {/* Main Footer Content */}
        <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 sm:gap-12 lg:gap-8 ${hideCTA ? "mt-0" : "mt-16"}`}>
          <div className="col-span-1 sm:col-span-2 lg:col-span-2 flex flex-col gap-4 items-center sm:items-start text-center sm:text-left">
            {/* Mobile Logo: Compact, only 'applin' */}
            <Logo variant="applin" locale={routeLocale} className="h-[32px] w-auto text-foreground md:hidden" />
            {/* Desktop Logo: Full brand 'applin currículos com IA' */}
            <Logo variant="curriculos" locale={routeLocale} className="hidden md:block h-[44px] w-auto text-foreground" />
            <p className="max-w-[200px] text-sm leading-relaxed text-muted-foreground/80">
              {t('footer.tagline')}
            </p>
            {showLanguageSwitcher && (
              <div className="relative mt-2 flex justify-center sm:justify-start">
                <LanguageSwitcher
                  variant="footer"
                  currentLocale={blogLanguageNavigation?.currentLocale ?? (institutionalRoute ? routeLocale : undefined)}
                  navigationTargets={blogLanguageNavigation?.targets}
                />
              </div>
            )}

            <div className="flex flex-col space-y-1 pt-2 items-center sm:items-start">
              <p className="text-xs text-muted-foreground/50 font-medium">
                {t('footer.rights')}
              </p>
              <p className="text-xs text-muted-foreground/50">
                {t('footer.refund')}
              </p>
            </div>
          </div>

          {/* Product Column */}
          <div className="flex flex-col space-y-5 items-center sm:items-start text-center sm:text-left">
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">{t('footer.product')}</h3>
            <ul className="flex flex-col space-y-3 items-center sm:items-start text-sm font-medium">
              <li>
                <Link 
                  href="/canvas" 
                  className="inline-block text-primary transition-colors duration-200 hover:text-primary/80 font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                >
                  {t('footer.createResume')}
                </Link>
              </li>
              <li>
                <Link href={freeTemplateHref} className="inline-block transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm text-foreground/80 hover:text-primary">
                  {t('footer.freeTemplate')}
                </Link>
              </li>
              {!shouldHideEditorialLinks && (
                <li>
                  <Link href={blogHref} className="inline-block transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm text-foreground/80 hover:text-primary">
                    {t('footer.blog')}
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Support Column */}
          <div className="flex flex-col space-y-5 items-center sm:items-start text-center sm:text-left">
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">{t('footer.support')}</h3>
            <ul className="flex flex-col space-y-3 items-center sm:items-start text-sm font-medium">
              <li>
                <Link href={helpHref} className="inline-block transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
                  {t('footer.helpCenter')}
                </Link>
              </li>
              <li>
                <a 
                  href={support.link} 
                  target={support.type === "whatsapp" ? "_blank" : undefined}
                  rel={support.type === "whatsapp" ? "noopener noreferrer" : undefined}
                  className="inline-block transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                >
                  {t('footer.emailSupport')}
                </a>
              </li>
            </ul>
          </div>

          {/* Legal Column */}
          <div className="flex flex-col space-y-5 items-center sm:items-start text-center sm:text-left">
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">{t('footer.legal')}</h3>
            <ul className="flex flex-col space-y-3 items-center sm:items-start text-sm font-medium">
              <li>
                <Link href={termsHref} className="inline-block transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
                  {t('footer.terms')}
                </Link>
              </li>
              <li>
                <Link href={privacyHref} className="inline-block transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
                  {t('footer.privacy')}
                </Link>
              </li>
              <li>
                <Link href={refundHref} className="inline-block transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
                  {t('footer.refundPolicy')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Social Media Column */}
          <div className="flex flex-col space-y-5 items-center sm:items-start text-center sm:text-left">
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">{t('footer.social')}</h3>
            <ul className="flex flex-col space-y-3.5 items-center sm:items-start text-sm font-medium">
              <li>
                <a 
                  href="https://www.linkedin.com/company/applin-ia" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  aria-label="LinkedIn"
                  className="group flex items-center gap-2 transition-all duration-200 hover:text-primary hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm p-1 -m-1"
                >
                  <LinkedinIcon className="h-4 w-4" />
                  LinkedIn
                </a>
              </li>
              <li>
                <a 
                  href="https://www.instagram.com/applin.ia/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  aria-label="Instagram"
                  className="group flex items-center gap-2 transition-all duration-200 hover:text-primary hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm p-1 -m-1"
                >
                  <InstagramIcon className="h-4 w-4" />
                  Instagram
                </a>
              </li>
              <li>
                <a 
                  href="https://www.tiktok.com/@applin.ia" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  aria-label="TikTok"
                  className="group flex items-center gap-2 transition-all duration-200 hover:text-primary hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm p-1 -m-1"
                >
                  <TikTokIcon className="h-4 w-4" />
                  TikTok
                </a>
              </li>
              <li>
                <a 
                  href="https://www.youtube.com/@applin_ia" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  aria-label="YouTube"
                  className="group flex items-center gap-2 transition-all duration-200 hover:text-primary hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm p-1 -m-1"
                >
                  <YoutubeIcon className="h-4 w-4" />
                  YouTube
                </a>
              </li>
              <li>
                <a 
                  href="https://www.facebook.com/applin.ia/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  aria-label="Facebook"
                  className="group flex items-center gap-2 transition-all duration-200 hover:text-primary hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm p-1 -m-1"
                >
                  <FacebookIcon className="h-4 w-4" />
                  Facebook
                </a>
              </li>
            </ul>
          </div>
        </div>

      </div>
    </footer>
  );
}
