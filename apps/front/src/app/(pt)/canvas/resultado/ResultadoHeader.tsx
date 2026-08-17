'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import { clearCanvasResultSession } from '@/features/canvas/session';
import { Logo } from '@/components/brand/Logo';

export default function ResultadoHeader() {
  const router = useRouter();
  const { t } = useSafeTranslation();

  const handleNewVersion = () => {
    clearCanvasResultSession();
    router.push('/canvas');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/canvas"
          className="group flex shrink-0 cursor-pointer items-center gap-2"
          aria-label="Início"
        >
          <Logo variant="applin" locale="pt" className="h-9 w-auto text-foreground transition-opacity group-hover:opacity-90 md:hidden" />
          <Logo variant="curriculos" locale="pt" className="hidden h-10 w-auto text-foreground transition-opacity group-hover:opacity-90 md:block" />
        </Link>

        <div className="mx-2 min-w-0 flex-1 sm:mx-4">
          <div
            className="h-3 w-full overflow-hidden rounded-full border border-zinc-200/10 bg-zinc-200 dark:bg-zinc-800"
            role="progressbar"
            aria-label="Progresso da geração"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={100}
          >
            <div className="h-full rounded-full bg-gradient-to-r from-orange-500 via-brand to-yellow-400" style={{ width: '100%' }} />
          </div>
        </div>

        <button
          type="button"
          onClick={handleNewVersion}
          className="shrink-0 rounded-md px-2 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/35"
        >
          {t('canvas.newVersion', 'Gerar nova versão')}
        </button>
      </div>
    </header>
  );
}
