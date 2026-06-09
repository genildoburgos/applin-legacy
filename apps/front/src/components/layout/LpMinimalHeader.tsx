'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/brand/Logo';
import { useTheme } from '@/components/providers/ThemeProvider';
import { THEME_PRESET } from '@/lib/theme';
import { useUtmParams } from '@/hooks/useUtmParams';

interface LpMinimalHeaderProps {
  ctaLabel?: string;
}

export default function LpMinimalHeader({ ctaLabel = 'Testar grátis agora' }: LpMinimalHeaderProps) {
  const { setTheme } = useTheme();
  const { buildCanvasUrl } = useUtmParams();

  useEffect(() => {
    setTheme(THEME_PRESET.LIGHT);
  }, [setTheme]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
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
          {/* Em mobile usa variant simples (menor), em sm+ usa curriculos completo */}
          <Logo variant="applin" className="h-9 w-auto text-foreground transition-opacity group-hover:opacity-90 sm:hidden" />
          <Logo variant="curriculos" className="hidden h-11 w-52 text-foreground transition-opacity group-hover:opacity-90 sm:block" />
        </a>

        {/* CTA único e focado — label menor em mobile para caber bem */}
        <Button asChild variant="brand" className="h-10 rounded-xl px-4 text-xs font-semibold sm:px-5 sm:text-sm">
          <Link href={buildCanvasUrl()}>
            <span className="sm:hidden">Testar grátis</span>
            <span className="hidden sm:inline">{ctaLabel}</span>
          </Link>
        </Button>
      </div>
    </header>
  );
}
