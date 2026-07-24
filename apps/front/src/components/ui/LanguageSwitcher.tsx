'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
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

interface LanguageSwitcherProps {
  currentLocale?: Locale;
  navigationTargets?: Partial<Record<Locale, LanguageNavigationTarget>>;
}

export function LanguageSwitcher({ currentLocale, navigationTargets }: LanguageSwitcherProps = {}) {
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

  function handleSelect(lang: LangOption) {
    i18n.changeLanguage(lang.id);
    setOpen(false);
  }

  function getOptionLabel(lang: LangOption, target: LanguageNavigationTarget | undefined): string {
    if (!target?.unavailable) {
      return lang.code;
    }

    return `${lang.code} · Hub`;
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
          onClick={() => handleSelect(lang)}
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
        onClick={() => handleSelect(lang)}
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
