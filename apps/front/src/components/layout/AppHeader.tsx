'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { usePolling } from '@/hooks/usePolling';
import { HelpCircle, LogOut, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Logo } from '@/components/brand/Logo';
import { AppNavigationLinks } from '@/components/layout/AppSidebar';
import { HelpModal } from '@/components/app/HelpModal';

import { usePathname } from 'next/navigation';

export function AppHeader() {
  const user = useAuthStore((s) => s.user);
  const credits = useAuthStore((s) => s.credits);
  const fetchCredits = useAuthStore((s) => s.fetchCredits);
  const logout = useAuthStore((s) => s.logout);
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);

  // Polling global de créditos para manter o Header sempre atualizado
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
    <header className="flex h-16 items-center justify-between gap-3 border-b border-border bg-background px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex items-center gap-2">
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                aria-label="Abrir menu de navegacao"
              >
                <Menu size={18} />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[84vw] max-w-[320px] p-0" showCloseButton={false}>
              <SheetHeader className="border-b border-border px-4 py-4">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <Link href="/app/resumes" onClick={() => setIsMobileMenuOpen(false)} className="inline-flex">
                  <Logo className="h-8 w-auto" />
                </Link>
              </SheetHeader>

              <div className="flex min-h-0 flex-1 flex-col pb-3">
                <AppNavigationLinks onNavigate={() => setIsMobileMenuOpen(false)} className="mt-5" />

                <div className="mt-auto border-t border-border px-4 pt-3">
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-3 px-3 text-muted-foreground hover:text-destructive"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      logout();
                    }}
                  >
                    <LogOut size={18} />
                    <span>Sair</span>
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <Link href="/app/resumes" className="md:hidden">
            <Logo className="h-6 w-auto" />
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
          <h1 className="truncate text-sm font-medium text-muted-foreground">
            Olá, <span className="text-foreground">{user?.nome ?? 'Usuário'}</span>
          </h1>
          <span className="hidden w-fit rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-bold text-brand uppercase tracking-wider border border-brand/20 sm:inline-flex">
            Beta
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <div
          className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-1.5"
          aria-label={`${credits} ${credits === 1 ? 'crédito disponível' : 'créditos disponíveis'}`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-brand/80" />
          <span className="text-[11px] font-medium text-muted-foreground">
            Créditos
          </span>
          <span className="text-sm font-semibold text-foreground sm:text-base">
            {credits}
          </span>
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-full text-muted-foreground hover:bg-brand/5 hover:text-brand"
          onClick={() => setIsHelpModalOpen(true)}
          aria-label="Ajuda"
        >
          <HelpCircle size={19} />
        </Button>

        <HelpModal open={isHelpModalOpen} onClose={() => setIsHelpModalOpen(false)} />
      </div>
    </header>
  );
}


