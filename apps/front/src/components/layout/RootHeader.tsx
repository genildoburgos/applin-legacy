"use client";

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useUtmParams } from '@/hooks/useUtmParams';
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/Logo";
import { useTheme } from '@/components/providers/ThemeProvider';
import { THEME_PRESET } from '@/lib/theme';
import { usePathname } from 'next/navigation';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import { getBlogHubPathForUiLocale, getBlogLanguageNavigation } from '@/lib/seo/blog-navigation';
import {
    findInstitutionalRouteByPath,
    getInstitutionalRoutePath,
} from '@/lib/seo/institutional-routes';
import type { RouteUiLanguage } from '@/lib/seo/route-locale';

function HeaderCTA({ className, onClick }: { className?: string; onClick?: () => void }) {
    const { buildCanvasUrl } = useUtmParams();
    const { t } = useSafeTranslation();
    return (
        <Button asChild variant="brand" className={className} onClick={onClick}>
            <Link href={buildCanvasUrl()} suppressHydrationWarning>{t('header.cta')}</Link>
        </Button>
    );
}

interface RootHeaderProps {
    activeSections?: string[];
}

export default function RootHeader({ activeSections }: RootHeaderProps = {}) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { setTheme } = useTheme();
    const { t } = useSafeTranslation();
    const pathname = usePathname();
    const institutionalRoute = findInstitutionalRouteByPath(pathname);
    const routeLocale: RouteUiLanguage =
        institutionalRoute?.locale ?? (pathname.startsWith('/en') ? 'en' : pathname.startsWith('/es') ? 'es' : 'pt');
    const homeHref = getInstitutionalRoutePath('home', routeLocale);
    const freeTemplateHref = getInstitutionalRoutePath('template-gratis', routeLocale);
    const localizedHomeAnchor = (anchor: string) => `${homeHref === '/' ? '' : homeHref}${anchor}`;
    const isMainLanding = institutionalRoute?.routeId === 'home' || institutionalRoute?.routeId === 'curriculo-com-ia';
    const isCampaignPage = pathname.startsWith('/lp/');
    const isOrganicResumePage =
        Boolean(institutionalRoute?.routeId?.startsWith('curriculo-')) || pathname.startsWith('/curriculo-');
    const hasLandingSectionLinks = isMainLanding || isCampaignPage || isOrganicResumePage;
    const isCanvasPage = pathname === '/canvas' || pathname.startsWith('/canvas/');
    const isPedidoPage = pathname === '/pedido' || pathname.startsWith('/pedido/');
    const isAdminPage = pathname === '/admin' || pathname.startsWith('/admin/');
    const isFeedbackPage = pathname === '/feedback' || pathname.startsWith('/feedback/');
    const isUnsubscribePage = pathname === '/unsubscribe' || pathname.startsWith('/unsubscribe/');
    const hideCTA = isCampaignPage || isCanvasPage || isPedidoPage || isAdminPage || isFeedbackPage || isUnsubscribePage;
    const blogLanguageNavigation = getBlogLanguageNavigation(pathname);
    const blogHref = blogLanguageNavigation
        ? blogLanguageNavigation.targets[blogLanguageNavigation.currentLocale].href
        : getBlogHubPathForUiLocale(routeLocale);

    const navLinks = isCanvasPage
        ? [
            { href: getInstitutionalRoutePath('ajuda', routeLocale), labelKey: 'header.help' },
            { href: getInstitutionalRoutePath('termos', routeLocale), labelKey: 'header.terms' },
            { href: getInstitutionalRoutePath('privacidade', routeLocale), labelKey: 'header.privacy' },
        ]
        : activeSections ? [
            { href: '#como-funciona', labelKey: 'header.howItWorks', show: activeSections.includes('comoFunciona') },
            { href: '#depoimentos', labelKey: 'header.testimonials', show: activeSections.includes('testimonials') },
            { href: '#precos', labelKey: 'header.pricing', show: activeSections.includes('pricing') },
            { href: '#faq', labelKey: 'header.faq', show: activeSections.includes('faq') },
        ].filter(link => link.show) : [
            { href: blogHref, labelKey: 'header.blog' },
            { href: hasLandingSectionLinks ? '#precos' : localizedHomeAnchor('#precos'), labelKey: 'header.pricing' },
            { href: hasLandingSectionLinks ? '#faq' : localizedHomeAnchor('#faq'), labelKey: 'header.faq' },
            { href: hasLandingSectionLinks ? '#como-funciona' : localizedHomeAnchor('#como-funciona'), labelKey: 'header.howItWorks' },
            { href: hasLandingSectionLinks ? '#antes-depois' : localizedHomeAnchor('#antes-depois'), labelKey: 'header.seeResult' },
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
            <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-8">
                        <Link
                            href={homeHref}
                            className="group flex items-center gap-2 cursor-pointer"
                            aria-label={t('header.homeLabel')}
                        >
                            {/* Mobile Logo: Compact, only 'applin' */}
                            <Logo variant="applin" locale={routeLocale} className="h-9 w-auto text-foreground transition-opacity group-hover:opacity-90 md:hidden" />
                            <Logo
                                variant="curriculos"
                                locale={routeLocale}
                                className="hidden md:block h-10 w-auto text-foreground transition-opacity group-hover:opacity-90"
                            />
                        </Link>
                    </div>

                    <nav className="hidden items-center gap-6 md:flex" aria-label={t('header.accountActions')}>
                        <div className="flex items-center gap-6">
                            {navLinks.map((link) => (
                                <Link key={link.href} href={link.href} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" suppressHydrationWarning>
                                    {t(link.labelKey)}
                                </Link>
                            ))}

                            {!hideCTA && (
                                <Suspense fallback={
                                    <Button asChild variant="brand" className="h-10 rounded-xl px-5 font-semibold">
                                        <Link href="/canvas" suppressHydrationWarning>{t('header.cta')}</Link>
                                    </Button>
                                }>
                                    <HeaderCTA className="h-10 rounded-xl px-5 font-semibold" />
                                </Suspense>
                            )}
                        </div>
                    </nav>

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
                    {!isCampaignPage && !isOrganicResumePage && !isCanvasPage && (
                        <Link
                            href={freeTemplateHref}
                            className="py-1.5 text-base font-semibold text-muted-foreground transition-colors hover:text-foreground tracking-tight"
                            onClick={() => setMobileMenuOpen(false)}
                            suppressHydrationWarning
                        >
                            {t('header.freeTemplate')}
                        </Link>
                    )}

                    {!hideCTA && (
                        <Suspense fallback={
                            <Button asChild variant="brand" className="mt-4 h-11 rounded-xl font-semibold" onClick={() => setMobileMenuOpen(false)}>
                                <Link href="/canvas">{t('header.cta')}</Link>
                            </Button>
                        }>
                            <HeaderCTA className="mt-4 h-11 rounded-xl font-semibold" onClick={() => setMobileMenuOpen(false)} />
                        </Suspense>
                    )}
                </div>
            </div>
        </>
    );
}
