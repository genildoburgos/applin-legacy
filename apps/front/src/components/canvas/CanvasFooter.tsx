'use client';

import Link from 'next/link';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import { getInstitutionalRoutePath } from '@/lib/seo/institutional-routes';
import type { RouteUiLanguage } from '@/lib/seo/route-locale';

function normalizeUiLanguage(language: string): RouteUiLanguage {
  if (language.startsWith('en')) return 'en';
  if (language.startsWith('es')) return 'es';
  return 'pt';
}

export default function CanvasFooter() {
  const { t, i18n } = useSafeTranslation();
  const locale = normalizeUiLanguage(i18n.language);

  const links = [
    { href: getInstitutionalRoutePath('privacidade', locale), label: t('canvas.footerPrivacy') },
    { href: getInstitutionalRoutePath('termos', locale), label: t('canvas.footerTerms') },
    { href: getInstitutionalRoutePath('ajuda', locale), label: t('canvas.footerHelp') },
  ];

  return (
    <footer className="border-t border-border/60 bg-background/40 py-5 text-muted-foreground">
      <div className="container mx-auto flex max-w-7xl flex-col items-center gap-2 px-4 text-center sm:px-6 lg:px-8">
        <nav aria-label={t('footer.legal')} className="text-[11px] font-medium">
          <ul className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            {links.map((link, index) => (
              <li key={link.href} className="flex items-center gap-x-2">
                {index > 0 && <span aria-hidden="true" className="text-muted-foreground/35">·</span>}
                <Link
                  href={link.href}
                  className="rounded-sm underline-offset-4 transition-colors hover:text-foreground hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  suppressHydrationWarning
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-[11px] font-medium text-muted-foreground/55" suppressHydrationWarning>
          {t('canvas.footerCopyright')}
        </p>
      </div>
    </footer>
  );
}
