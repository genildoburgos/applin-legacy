'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/brand/Logo';
import { useTheme } from '@/components/providers/ThemeProvider';
import { THEME_PRESET } from '@/lib/theme';
import { useUtmParams } from '@/hooks/useUtmParams';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';

interface LpMinimalHeaderProps {
  ctaLabel?: string;
}

export default function LpMinimalHeader({ ctaLabel = 'Testar grátis agora' }: LpMinimalHeaderProps) {
  const { setTheme } = useTheme();
  const { buildCanvasUrl } = useUtmParams();
  const { t } = useSafeTranslation();

  useEffect(() => {
    setTheme(THEME_PRESET.LIGHT);
  }, [setTheme]);

  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo — sem nav, apenas identidade da marca */}
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            window.location.reload();
          }}
          className="group flex items-center gap-2 cursor-pointer"
          aria-label="Recarregar página"
        >
          {/* Mobile Logo: Compact, only 'applin' */}
          <Logo variant="applin" className="h-9 w-auto text-foreground transition-opacity group-hover:opacity-90 md:hidden" />
          {/* Desktop Logo: Full brand 'applin currículos com IA' */}
          <Logo variant="curriculos" className="hidden md:block h-10 w-auto text-foreground transition-opacity group-hover:opacity-90" />
        </a>

        {/* CTA e Language Switcher */}
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          
          <Button asChild variant="brand" className="h-10 rounded-xl px-4 text-xs font-semibold sm:px-5 sm:text-sm">
            <Link href={buildCanvasUrl()}>
              <span className="sm:hidden">{t('header.ctaMobile', { defaultValue: 'Testar grátis' })}</span>
              <span className="hidden sm:inline">{ctaLabel}</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
