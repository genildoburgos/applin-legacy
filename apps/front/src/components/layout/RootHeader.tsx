"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useUtmParams } from '@/hooks/useUtmParams';
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/Logo";
import { useTheme } from '@/components/providers/ThemeProvider';
import { THEME_PRESET } from '@/lib/theme';
import { usePathname } from 'next/navigation';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { useTranslation } from 'react-i18next';

function HeaderCTA({ className, onClick }: { className?: string; onClick?: () => void }) {
    const { buildCanvasUrl } = useUtmParams();
    const { t } = useTranslation();
    return (
        <Button asChild variant="brand" className={className} onClick={onClick}>
            <Link href={buildCanvasUrl()}>{t('header.cta')}</Link>
        </Button>
    );
}

export default function RootHeader() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { setTheme } = useTheme();
    const { t } = useTranslation();
    const pathname = usePathname();
    const isMainLanding = pathname === '/' || pathname === '/curriculo-com-ia';
    const isCanvasPage = pathname === '/canvas';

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
                            href="/"
                            className="group flex items-center gap-2 cursor-pointer"
                            aria-label="Página inicial"
                        >
                            <Logo variant="curriculos" className="h-12 w-56 md:h-14 md:w-64 text-foreground transition-opacity group-hover:opacity-90" />
                        </Link>

                        {/* <nav className="hidden items-center gap-6 md:flex" aria-label="Navegação de links">
                            <Link href="/lp/template-gratis" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground">
                                Template Grátis (ATS)
                            </Link>
                        </nav> */}
                    </div>

                    <nav className="hidden items-center gap-6 md:flex" aria-label="Ações da conta">
                         <Link href={isMainLanding ? "#precos" : "/#precos"} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                            {t('header.pricing')}
                        </Link>
                        <Link href={isMainLanding ? "#faq" : "/#faq"} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                            {t('header.faq')}
                        </Link>
                        <Link href={isMainLanding ? "#como-funciona" : "/#como-funciona"} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                            {t('header.howItWorks')}
                        </Link>
                        <Link href={isMainLanding ? "#antes-depois" : "/#antes-depois"} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                            {t('header.seeResult')}
                        </Link>
                        

                        {!isMainLanding && !isCanvasPage && (
                            <Suspense fallback={
                                <Button asChild variant="brand" className="h-10 rounded-xl px-5 font-semibold">
                                    <Link href="/canvas">{t('header.cta')}</Link>
                                </Button>
                            }>
                                <HeaderCTA className="h-10 rounded-xl px-5 font-semibold" />
                            </Suspense>
                        )}

                        <LanguageSwitcher />
                    </nav>

                    <button
                        className="relative z-50 rounded-md border border-border/80 bg-surface/70 p-2 text-muted-foreground transition-colors hover:bg-surface-hover/50 hover:text-foreground md:hidden"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
                        aria-expanded={mobileMenuOpen}
                    >
                        {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </button>
                </div>
            </header>

            <div
                className={`fixed inset-0 z-40 bg-background/70 backdrop-blur-sm transition-opacity duration-200 md:hidden ${mobileMenuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}
                aria-hidden="true"
                onClick={() => setMobileMenuOpen(false)}
            />

            <div
                className={`fixed right-0 top-0 z-50 flex h-full w-[82%] max-w-sm transform flex-col border-l border-border/80 bg-surface px-6 pt-24 shadow-sm transition-transform duration-200 ease-in-out md:hidden ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}
            >
                <div className="flex flex-col space-y-6">
                    <Link
                        href={isMainLanding ? "#como-funciona" : "/#como-funciona"}
                        className="border-b border-border/60 py-2 text-lg font-medium text-muted-foreground transition-colors hover:text-foreground"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        {t('header.howItWorks')}
                    </Link>
                    <Link
                        href={isMainLanding ? "#antes-depois" : "/#antes-depois"}
                        className="border-b border-border/60 py-2 text-lg font-medium text-muted-foreground transition-colors hover:text-foreground"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        {t('header.seeResult')}
                    </Link>
                    <Link
                        href={isMainLanding ? "#precos" : "/#precos"}
                        className="border-b border-border/60 py-2 text-lg font-medium text-muted-foreground transition-colors hover:text-foreground"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        {t('header.pricing')}
                    </Link>
                    <Link
                        href={isMainLanding ? "#faq" : "/#faq"}
                        className="border-b border-border/60 py-2 text-lg font-medium text-muted-foreground transition-colors hover:text-foreground"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        {t('header.faq')}
                    </Link>
                    <Link
                        href="/lp/template-gratis"
                        className="border-b border-border/60 py-2 text-lg font-medium text-muted-foreground transition-colors hover:text-foreground"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        {t('header.freeTemplate')}
                    </Link>

                    <div className="border-b border-border/60 py-2">
                        <LanguageSwitcher />
                    </div>

                    {!isCanvasPage && (
                        <Suspense fallback={
                            <Button asChild variant="brand" className="mt-6 h-11 rounded-xl font-semibold" onClick={() => setMobileMenuOpen(false)}>
                                <Link href="/canvas">{t('header.cta')}</Link>
                            </Button>
                        }>
                            <HeaderCTA className="mt-6 h-11 rounded-xl font-semibold" onClick={() => setMobileMenuOpen(false)} />
                        </Suspense>
                    )}
                </div>
            </div>
        </>
    );
}
