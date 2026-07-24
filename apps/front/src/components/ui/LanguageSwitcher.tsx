'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { FlagIcon } from './FlagIcon';
import type { UiLocale } from '@/lib/seo/blog-navigation';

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
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const resolvedCurrentLocale = currentLocale ?? i18n.language;
  const currentLang = mounted
    ? (LANGUAGES.find((l) => l.id === resolvedCurrentLocale) ?? LANGUAGES[0])
    : LANGUAGES[0];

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

  function getOptionLabel(lang: LangOption, target: LanguageNavigationTarget | undefined): string {
    if (!target?.unavailable) {
      return lang.code;
    }

    return `${lang.code} · Hub`;
  }

  if (variant === 'footer') {
    const currentLangLabel = LANGUAGE_LABELS[resolvedCurrentLocale as Locale] || LANGUAGE_LABELS.pt;

    const renderFooterOption = (langId: Locale, text: string) => {
      const target = navigationTargets?.[langId];
      const isSelected = resolvedCurrentLocale === langId;
      const className = cn(
        "text-left transition-colors py-1 block w-full text-xs cursor-pointer",
        isSelected
          ? "text-primary font-semibold"
          : "text-muted-foreground/80 hover:text-foreground hover:underline"
      );

      if (target) {
        return (
          <Link
            href={target.href}
            onClick={() => handleSelect(langId)}
            className={className}
            title={target.unavailable ? 'Tradução indisponível; abrindo o hub do idioma.' : undefined}
          >
            {text}
          </Link>
        );
      }

      return (
        <button
          type="button"
          onClick={() => handleSelect(langId)}
          className={className}
        >
          {text}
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
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 z-50 mb-2 overflow-hidden rounded-xl border border-border bg-background shadow-2xl animate-in fade-in-0 slide-in-from-bottom-2 duration-150 p-4 min-w-[280px] sm:min-w-[420px]">
            <div className="grid grid-cols-3 gap-4">
              {/* Option 1: Brasil */}
              <div className="flex flex-col gap-1.5 text-left">
                <div className="flex items-center gap-1.5 font-bold text-foreground text-xs">
                  <FlagIcon country="BR" className="h-3 w-4 rounded-xs border border-border/10 shrink-0" />
                  <span>Brasil</span>
                </div>
                <div className="flex flex-col pl-5.5">
                  {renderFooterOption('pt', 'Português')}
                  {renderFooterOption('en', 'English')}
                </div>
              </div>

              {/* Option 2: United States */}
              <div className="flex flex-col gap-1.5 text-left">
                <div className="flex items-center gap-1.5 font-bold text-foreground text-xs">
                  <FlagIcon country="US" className="h-3 w-4 rounded-xs border border-border/10 shrink-0" />
                  <span>United States</span>
                </div>
                <div className="flex flex-col pl-5.5">
                  {renderFooterOption('en', 'English')}
                  {renderFooterOption('es', 'Español')}
                </div>
              </div>

              {/* Option 3: España */}
              <div className="flex flex-col gap-1.5 text-left">
                <div className="flex items-center gap-1.5 font-bold text-foreground text-xs">
                  <FlagIcon country="ES" className="h-3 w-4 rounded-xs border border-border/10 shrink-0" />
                  <span>España</span>
                </div>
                <div className="flex flex-col pl-5.5">
                  {renderFooterOption('es', 'Español')}
                  {renderFooterOption('en', 'English')}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  function renderLanguageOption(lang: LangOption) {
    const target = navigationTargets?.[lang.id];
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

    if (target) {
      return (
        <Link
          key={lang.id}
          href={target.href}
          onClick={() => handleSelect(lang.id)}
          className={className}
          title={target.unavailable ? 'Tradução indisponível; abrindo o hub do idioma.' : undefined}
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
