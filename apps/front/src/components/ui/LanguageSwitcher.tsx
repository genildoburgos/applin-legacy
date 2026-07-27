'use client';

import { useState, useRef, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { FlagIcon } from './FlagIcon';
import type { UiLocale } from '@/lib/seo/blog-navigation';
import { buildLocalizedInstitutionalUrl } from '@/lib/seo/institutional-routes';

type Locale = UiLocale;

interface LanguageNavigationTarget {
  href: string;
  unavailable?: boolean;
}

interface LangOption {
  id: Locale;
  country: string;
  code: string;
  flag: string;
}

const LANGUAGES: LangOption[] = [
  { id: 'pt', country: 'BR', code: 'PT', flag: '🇧🇷' },
  { id: 'en', country: 'US', code: 'EN', flag: '🇺🇸' },
  { id: 'es', country: 'ES', code: 'ES', flag: '🇪🇸' },
];

const LANGUAGE_LABELS: Record<Locale, string> = {
  pt: 'Brasil (Português)',
  en: 'United States (English)',
  es: 'España (Español)',
};

const subscribeToSearch = () => () => {};
const getSearchSnapshot = () => (typeof window === 'undefined' ? '' : window.location.search);
const getServerSearchSnapshot = () => '';

interface LanguageSwitcherProps {
  currentLocale?: Locale;
  navigationTargets?: Partial<Record<Locale, LanguageNavigationTarget>>;
  variant?: 'header' | 'footer';
}

export function LanguageSwitcher({
  currentLocale,
  navigationTargets,
  variant = 'header',
}: LanguageSwitcherProps = {}) {
  const { i18n } = useTranslation();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const currentSearch = useSyncExternalStore(subscribeToSearch, getSearchSnapshot, getServerSearchSnapshot);

  const rawLocale = currentLocale ?? i18n.language;
  const resolvedCurrentLocale: Locale = rawLocale?.startsWith('en')
    ? 'en'
    : rawLocale?.startsWith('es')
    ? 'es'
    : 'pt';
  const currentLang = LANGUAGES.find((l) => l.id === resolvedCurrentLocale) ?? LANGUAGES[0];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleSelect(langId: Locale) {
    i18n.changeLanguage(langId);
    setOpen(false);
  }

  function getOptionHref(langId: Locale): string | null {
    const target = navigationTargets?.[langId];
    if (target?.href) return target.href;
    return buildLocalizedInstitutionalUrl(pathname, currentSearch, langId);
  }

  function getOptionLabel(lang: LangOption, target: LanguageNavigationTarget | undefined): string {
    if (!target?.unavailable) {
      return lang.code;
    }
    return `${lang.code} · Hub`;
  }

  if (variant === 'footer') {
    const currentLangLabel = LANGUAGE_LABELS[resolvedCurrentLocale as Locale] || LANGUAGE_LABELS.pt;

    const renderFooterOption = (langId: Locale, country: 'BR' | 'US' | 'ES', countryName: string, langName: string) => {
      const target = navigationTargets?.[langId];
      const href = getOptionHref(langId);
      const isSelected = resolvedCurrentLocale === langId;
      const className = cn(
        "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs transition-colors cursor-pointer text-left",
        isSelected
          ? "bg-muted/60 text-primary font-semibold"
          : "text-muted-foreground hover:bg-muted/30 hover:text-foreground"
      );

      const content = (
        <>
          <FlagIcon country={country} className="h-3 w-4.5 rounded-xs border border-border/10 shrink-0" />
          <div className="flex flex-col text-left">
            <span className="font-bold text-foreground leading-none">{countryName}</span>
            <span className="text-[10px] text-muted-foreground mt-0.5">{langName}</span>
          </div>
        </>
      );

      if (href) {
        return (
          <Link
            key={langId}
            href={href}
            onClick={() => handleSelect(langId)}
            className={className}
            title={target?.unavailable ? 'Tradução indisponível; abrindo o hub do idioma.' : undefined}
          >
            {content}
          </Link>
        );
      }

      return (
        <button
          key={langId}
          type="button"
          onClick={() => handleSelect(langId)}
          className={className}
        >
          {content}
        </button>
      );
    };

    return (
      <div ref={ref} className="relative inline-block text-left">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground/60 transition-colors hover:text-foreground focus:outline-none cursor-pointer"
          aria-label="Selecionar idioma"
          aria-expanded={open}
        >
          <Globe className="h-3.5 w-3.5 text-muted-foreground/60" />
          <span>{currentLangLabel}</span>
        </button>

        {open && (
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 z-50 mb-2 overflow-hidden rounded-xl border border-border bg-background shadow-2xl animate-in fade-in-0 slide-in-from-bottom-2 duration-150 p-1.5 min-w-[200px]">
            <div className="flex flex-col gap-1">
              {renderFooterOption('pt', 'BR', 'Brasil', 'Português')}
              {renderFooterOption('en', 'US', 'United States', 'English')}
              {renderFooterOption('es', 'ES', 'España', 'Español')}
            </div>
          </div>
        )}
      </div>
    );
  }

  function renderLanguageOption(lang: LangOption) {
    const target = navigationTargets?.[lang.id];
    const href = getOptionHref(lang.id);
    const className = cn(
      'flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors',
      currentLang.id === lang.id
        ? 'bg-muted/40 text-foreground font-semibold'
        : 'text-muted-foreground hover:bg-muted/30 hover:text-foreground'
    );
    const content = (
      <>
        <FlagIcon country={lang.country as 'BR' | 'US' | 'ES'} className="h-3.5 w-5 rounded-xs border border-border/10 shadow-xs shrink-0" />
        <span className="font-semibold text-xs tracking-tight">{getOptionLabel(lang, target)}</span>
      </>
    );

    if (href) {
      return (
        <Link
          key={lang.id}
          href={href}
          onClick={() => handleSelect(lang.id)}
          className={className}
          title={target?.unavailable ? 'Tradução indisponível; abrindo o hub do idioma.' : undefined}
        >
          {content}
        </Link>
      );
    }

    return (
      <button
        key={lang.id}
        type="button"
        onClick={() => handleSelect(lang.id)}
        className={className}
      >
        {content}
      </button>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 rounded-lg border border-border/80 bg-surface/50 px-2.5 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover/50 hover:border-muted-foreground/40"
        aria-label="Selecionar idioma"
        aria-expanded={open}
      >
        <FlagIcon country={currentLang.country as 'BR' | 'US' | 'ES'} className="h-3.5 w-5 rounded-xs border border-border/10 shadow-xs shrink-0" />
        <span className="font-semibold text-xs tracking-tight">{currentLang.code}</span>
        <ChevronDown className={cn('h-3.5 w-3.5 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-1.5 min-w-[120px] overflow-hidden rounded-lg border border-border/60 bg-background p-1 animate-in fade-in-0 zoom-in-95">
          {LANGUAGES.map(renderLanguageOption)}
        </div>
      )}
    </div>
  );
}
