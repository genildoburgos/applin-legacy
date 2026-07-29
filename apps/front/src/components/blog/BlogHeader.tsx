"use client";

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useUtmParams } from '@/hooks/useUtmParams';
import { Menu, X, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/Logo";
import { useTheme } from '@/components/providers/ThemeProvider';
import { THEME_PRESET } from '@/lib/theme';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import { getBlogHubPathForUiLocale, getBlogLanguageNavigation } from '@/lib/seo/blog-navigation';
import { findInstitutionalRouteByPath, getInstitutionalRoutePath } from '@/lib/seo/institutional-routes';
import type { RouteUiLanguage } from '@/lib/seo/route-locale';
import { BLOG_LOCALE_HUB_LABELS } from '@/lib/seo/blog';
import type { BlogLocale } from '@/lib/seo/blog';

function HeaderCTA({ className, onClick }: { className?: string; onClick?: () => void }) {
    const { buildCanvasUrl } = useUtmParams();
    const { t } = useSafeTranslation();
    return (
        <Button asChild variant="brand" className={className} onClick={onClick}>
            <Link href={buildCanvasUrl()} suppressHydrationWarning>{t('header.cta')}</Link>
        </Button>
    );
}

function BlogHeaderSearch({ placeholder, blogPath }: { placeholder: string; blogPath: string }) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const q = searchParams.get("q") || "";
    const [value, setValue] = useState(q);

    const [prevQ, setPrevQ] = useState(q);
    if (q !== prevQ) {
        setPrevQ(q);
        setValue(q);
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setValue(val);
        const targetUrl = val ? `${blogPath}?q=${encodeURIComponent(val)}` : blogPath;
        if (pathname === blogPath) {
            router.replace(targetUrl, { scroll: false });
        } else {
            router.push(targetUrl);
        }
    };

    return (
        <div className="relative w-full md:w-60">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
                type="text"
                value={value}
                onChange={handleChange}
                placeholder={placeholder}
                className="w-full rounded-full border border-border bg-muted/20 py-2.5 pl-9 pr-4 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary focus:bg-background transition"
            />
        </div>
    );
}

export default function BlogHeader() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { setTheme } = useTheme();
    const { t } = useSafeTranslation();
    const pathname = usePathname();
    const institutionalRoute = findInstitutionalRouteByPath(pathname);
    const routeLocale: RouteUiLanguage =
        institutionalRoute?.locale ?? (pathname.startsWith('/en') ? 'en' : pathname.startsWith('/es') ? 'es' : 'pt');
    const homeHref = getInstitutionalRoutePath('home', routeLocale);
    
    const blogLanguageNavigation = getBlogLanguageNavigation(pathname);
    const blogHref = blogLanguageNavigation
        ? blogLanguageNavigation.targets[blogLanguageNavigation.currentLocale].href
        : getBlogHubPathForUiLocale(routeLocale);

    // Resolve specific blog labels for the search input
    const blogLocaleKey: BlogLocale = routeLocale === 'en' ? 'en-US' : routeLocale === 'es' ? 'es-ES' : 'pt-BR';
    const blogLabels = BLOG_LOCALE_HUB_LABELS[blogLocaleKey] || BLOG_LOCALE_HUB_LABELS['pt-BR'];

    const navLinks = [
        { href: blogHref, labelKey: 'header.blog' },
        { href: homeHref, labelKey: 'header.homeLabel' },
    ];

    useEffect(() => {
        setTheme(THEME_PRESET.LIGHT);
    }, [setTheme]);

    useEffect(() => {
        if (mobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
    }, [mobileMenuOpen]);

    return (
        <>
            <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-6">
                        <Link
                            href={homeHref}
                            className="group flex items-center gap-2 cursor-pointer"
                            aria-label={t('header.homeLabel')}
                        >
                            <Logo variant="applin" locale={routeLocale} className="h-9 w-auto text-foreground transition-opacity group-hover:opacity-90 md:hidden" />
                            <Logo
                                variant="carreira"
                                locale={routeLocale}
                                className="hidden md:block h-10 w-auto text-foreground transition-opacity group-hover:opacity-90"
                            />
                        </Link>
                    </div>

                    <div className="hidden md:flex items-center gap-6 flex-1 justify-end max-w-xl">
                        <Suspense fallback={<div className="w-60 h-9 bg-muted/20 rounded-full animate-pulse" />}>
                            <BlogHeaderSearch placeholder={blogLabels.searchPlaceholder} blogPath={blogHref} />
                        </Suspense>

                        <nav className="flex items-center gap-5" aria-label={t('header.accountActions')}>
                            {navLinks.map((link) => (
                                <Link key={link.href} href={link.href} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" suppressHydrationWarning>
                                    {t(link.labelKey)}
                                </Link>
                            ))}
                            <HeaderCTA className="h-10 rounded-xl px-5 font-semibold" />
                        </nav>
                    </div>

                    <div className="flex items-center gap-3 md:hidden">
                        <button
                            className="relative z-50 p-1.5 text-muted-foreground transition-colors hover:text-foreground focus:outline-none"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            aria-label={mobileMenuOpen ? t('header.closeMenu') : t('header.openMenu')}
                            aria-expanded={mobileMenuOpen}
                        >
                            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </button>
                    </div>
                </div>
            </header>

            <div
                className={`fixed inset-0 z-30 bg-background/70 backdrop-blur-sm transition-opacity duration-200 md:hidden ${mobileMenuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}
                aria-hidden="true"
                onClick={() => setMobileMenuOpen(false)}
            />

            <div
                className={`fixed right-0 top-16 z-40 flex h-[calc(100vh-4rem)] w-[82%] max-w-sm transform flex-col border-l border-border/80 bg-surface px-6 pt-8 shadow-sm transition-transform duration-200 ease-in-out md:hidden ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}
            >
                <div className="flex flex-col space-y-4">
                    <Suspense fallback={<div className="w-full h-9 bg-muted/20 rounded-full animate-pulse" />}>
                        <BlogHeaderSearch placeholder={blogLabels.searchPlaceholder} blogPath={blogHref} />
                    </Suspense>

                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className="py-1.5 text-base font-semibold text-muted-foreground transition-colors hover:text-foreground tracking-tight"
                            onClick={() => setMobileMenuOpen(false)}
                            suppressHydrationWarning
                        >
                            {t(link.labelKey)}
                        </Link>
                    ))}

                    <HeaderCTA className="mt-4 h-11 rounded-xl font-semibold" onClick={() => setMobileMenuOpen(false)} />
                </div>
            </div>
        </>
    );
}
