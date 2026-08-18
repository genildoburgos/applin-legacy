"use client";

import { useState, useEffect, Suspense, useMemo, useId } from 'react';
import type { ChangeEvent, KeyboardEvent } from 'react';
import Link from 'next/link';
import { useUtmParams } from '@/hooks/useUtmParams';
import { ArrowRight, Menu, X, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/Logo";
import { useTheme } from '@/components/providers/ThemeProvider';
import { THEME_PRESET } from '@/lib/theme';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import { getBlogHubPathForUiLocale } from '@/lib/seo/blog-navigation';
import { findInstitutionalRouteByPath, getInstitutionalRoutePath } from '@/lib/seo/institutional-routes';
import type { RouteUiLanguage } from '@/lib/seo/route-locale';
import { BLOG_LOCALE_HUB_LABELS, getBlogPostUrl, getPublishedBlogPosts } from '@/lib/seo/blog';
import type { BlogLocale, BlogPost } from '@/lib/seo/blog';

const MAX_SEARCH_RESULTS = 6;

function normalizeSearchText(value: string) {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function getPostSearchText(post: BlogPost) {
    return normalizeSearchText(
        [
            post.title,
            post.description,
            post.excerpt,
            post.category,
            post.primaryQuestion,
            post.heroAnswer,
            ...post.tags,
        ].join(" "),
    );
}

function HeaderCTA({ className, onClick }: { className?: string; onClick?: () => void }) {
    const { buildCanvasUrl } = useUtmParams();
    const { t } = useSafeTranslation();
    return (
        <Button asChild variant="brand" className={className} onClick={onClick}>
            <Link href={buildCanvasUrl()} suppressHydrationWarning>{t('header.cta')}</Link>
        </Button>
    );
}

function BlogHeaderSearch({
    placeholder,
    blogPath,
    locale,
    labels,
    onNavigate,
}: {
    placeholder: string;
    blogPath: string;
    locale: BlogLocale;
    labels: (typeof BLOG_LOCALE_HUB_LABELS)[BlogLocale];
    onNavigate?: () => void;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const resultsId = useId();
    const q = searchParams.get("q") || "";
    const [value, setValue] = useState(q);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        setValue(q);
    }, [q]);

    const posts = useMemo(() => getPublishedBlogPosts(locale), [locale]);
    const searchablePosts = useMemo(
        () => posts.map((post) => ({ post, haystack: getPostSearchText(post) })),
        [posts],
    );

    const normalizedQuery = normalizeSearchText(value);
    const results = useMemo(() => {
        if (!normalizedQuery) return [];

        return searchablePosts
            .filter(({ haystack }) => haystack.includes(normalizedQuery))
            .map(({ post }) => post)
            .slice(0, MAX_SEARCH_RESULTS);
    }, [normalizedQuery, searchablePosts]);

    const hasQuery = value.trim().length > 0;
    const shouldShowPanel = isOpen && hasQuery;

    const navigateToSearch = (nextValue: string) => {
        const trimmedValue = nextValue.trim();
        const targetUrl = trimmedValue ? `${blogPath}?q=${encodeURIComponent(trimmedValue)}` : blogPath;

        if (pathname === blogPath) {
            router.replace(targetUrl, { scroll: false });
        } else {
            router.push(targetUrl);
        }
    };

    const navigateToPost = (post: BlogPost) => {
        setIsOpen(false);
        onNavigate?.();
        router.push(getBlogPostUrl(post));
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setValue(val);
        setIsOpen(true);

        if (pathname === blogPath) {
            navigateToSearch(val);
        }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Escape") {
            setIsOpen(false);
            return;
        }

        if (event.key === "Enter") {
            event.preventDefault();

            if (results[0]) {
                navigateToPost(results[0]);
                return;
            }

            setIsOpen(false);
            onNavigate?.();
            navigateToSearch(value);
        }
    };

    const clearSearch = () => {
        setValue("");
        setIsOpen(false);

        if (pathname === blogPath) {
            router.replace(blogPath, { scroll: false });
        }
    };

    return (
        <div
            className="relative w-full md:w-72"
            onBlur={(event) => {
                const nextFocusedElement = event.relatedTarget instanceof Node ? event.relatedTarget : null;

                if (!nextFocusedElement || !event.currentTarget.contains(nextFocusedElement)) {
                    setIsOpen(false);
                }
            }}
        >
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
                type="text"
                value={value}
                onChange={handleChange}
                onFocus={() => setIsOpen(true)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className="w-full rounded-full border border-border bg-muted/20 py-2.5 pl-9 pr-10 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary focus:bg-background transition"
                aria-label={placeholder}
                aria-autocomplete="list"
                aria-expanded={shouldShowPanel}
                aria-controls={resultsId}
                aria-haspopup="listbox"
                role="combobox"
            />
            {hasQuery && (
                <button
                    type="button"
                    onClick={clearSearch}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    aria-label={labels.clearSearchAria}
                >
                    <X className="h-3.5 w-3.5" />
                </button>
            )}

            {shouldShowPanel && (
                <div
                    id={resultsId}
                    role="listbox"
                    className="absolute left-0 top-[calc(100%+0.5rem)] z-50 w-full overflow-hidden rounded-lg border border-border bg-background shadow-lg md:w-[24rem]"
                >
                    <div className="max-h-[70vh] overflow-y-auto py-2">
                        {results.length > 0 ? (
                            results.map((post) => (
                                <button
                                    key={`${post.locale}:${post.slug}`}
                                    type="button"
                                    role="option"
                                    aria-selected="false"
                                    onMouseDown={(event) => event.preventDefault()}
                                    onClick={() => navigateToPost(post)}
                                    className="block w-full px-4 py-3 text-left transition hover:bg-muted/60 focus:bg-muted/60 focus:outline-none"
                                >
                                    <span className="block text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-primary">
                                        {post.category}
                                    </span>
                                    <span className="mt-1 block text-sm font-semibold leading-snug text-foreground">
                                        {post.title}
                                    </span>
                                    <span className="mt-1 block line-clamp-2 text-xs leading-5 text-muted-foreground">
                                        {post.excerpt}
                                    </span>
                                </button>
                            ))
                        ) : (
                            <div className="px-4 py-4 text-sm text-muted-foreground">
                                {labels.noResults}
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => {
                            setIsOpen(false);
                            onNavigate?.();
                            navigateToSearch(value);
                        }}
                        className="flex w-full items-center justify-between border-t border-border bg-muted/20 px-4 py-3 text-left text-xs font-semibold text-primary transition hover:bg-muted/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        <span>{labels.allGuides}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                </div>
            )}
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
    
    // Resolve specific blog labels for the search input
    const blogLocaleKey: BlogLocale = routeLocale === 'en' ? 'en-US' : routeLocale === 'es' ? 'es-ES' : 'pt-BR';
    const blogHubHref = getBlogHubPathForUiLocale(routeLocale);
    const blogLabels = BLOG_LOCALE_HUB_LABELS[blogLocaleKey] || BLOG_LOCALE_HUB_LABELS['pt-BR'];

    const navLinks = [
        { href: blogHubHref, labelKey: 'header.blog' },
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
                        <Suspense fallback={<div className="w-72 h-9 bg-muted/20 rounded-full animate-pulse" />}>
                            <BlogHeaderSearch placeholder={blogLabels.searchPlaceholder} blogPath={blogHubHref} locale={blogLocaleKey} labels={blogLabels} />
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
                        <BlogHeaderSearch
                            placeholder={blogLabels.searchPlaceholder}
                            blogPath={blogHubHref}
                            locale={blogLocaleKey}
                            labels={blogLabels}
                            onNavigate={() => setMobileMenuOpen(false)}
                        />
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
