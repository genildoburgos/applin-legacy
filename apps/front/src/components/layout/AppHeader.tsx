'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CircleUserRound, HelpCircle, LogOut, Wallet } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { usePolling } from '@/hooks/usePolling';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/brand/Logo';
import { HelpModal } from '@/components/app/HelpModal';

export function AppHeader() {
  const user = useAuthStore((s) => s.user);
  const credits = useAuthStore((s) => s.credits);
  const fetchCredits = useAuthStore((s) => s.fetchCredits);
  const logout = useAuthStore((s) => s.logout);
  const pathname = usePathname();
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);

  usePolling(
    async () => {
      await fetchCredits();
    },
    {
      enabled: !!user && !pathname.includes('/billing'),
      strategy: 60000,
    }
  );

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 px-4 py-3 backdrop-blur-sm sm:px-6">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 sm:gap-3">
        <Link href="/app/resumes" className="inline-flex items-center" aria-label="Ir para curriculos">
          <Logo className="h-7 w-auto sm:h-8" />
        </Link>

        <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
          <Link
            href="/app/account/billing"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-1.5"
            aria-label={`${credits} ${credits === 1 ? 'credito disponivel' : 'creditos disponiveis'}`}
          >
            <Wallet size={14} className="text-muted-foreground" />
            <span className="text-[11px] font-medium text-muted-foreground">Creditos</span>
            <span className="text-sm font-semibold text-foreground">{credits}</span>
          </Link>

          <Button asChild variant="ghost" size="sm" className="gap-2">
            <Link href="/app/account" aria-label="Abrir conta e configuracoes">
              <CircleUserRound size={17} />
              <span className="hidden sm:inline">{user?.nome?.split(' ')[0] || 'Conta'}</span>
              <span className="sm:hidden">Conta</span>
            </Link>
          </Button>
        </div>
      </div>

      <div className="mx-auto mt-2 flex w-full max-w-7xl items-center justify-end gap-1 sm:mt-0 sm:gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 text-muted-foreground hover:bg-brand/5 hover:text-brand"
          onClick={() => setIsHelpModalOpen(true)}
          aria-label="Ajuda"
        >
          <HelpCircle size={16} />
          <span>Ajuda</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className="gap-2 text-muted-foreground hover:text-destructive"
          onClick={() => logout()}
          aria-label="Sair"
        >
          <LogOut size={16} />
          <span>Sair</span>
        </Button>
      </div>

      <HelpModal open={isHelpModalOpen} onClose={() => setIsHelpModalOpen(false)} />
    </header>
  );
}