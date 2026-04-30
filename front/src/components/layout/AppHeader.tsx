'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { usePolling } from '@/hooks/usePolling';
import { LogOut, Menu, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Logo } from '@/components/brand/Logo';
import { AppNavigationLinks } from '@/components/layout/AppSidebar';

export function AppHeader() {
  const user = useAuthStore((s) => s.user);
  const credits = useAuthStore((s) => s.credits);
  const fetchCredits = useAuthStore((s) => s.fetchCredits);
  const fsmState = useCurriculosFlowStore((s) => s.fsmState);
  const logout = useAuthStore((s) => s.logout);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Polling global de créditos para manter o Header sempre atualizado
  // Se 'user' for nulo/inválido, passamos 'null' pro hook, o que irá pausar o polling inteligentemente
  usePolling(() => {
    void fetchCredits().catch(() => {
      // No-op: store already logs fetch errors.
    });
  }, user && fsmState !== 'PAYWALL' ? 60000 : null);

  return (
    <header className="flex h-16 items-center justify-between gap-3 border-b border-border bg-background px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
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
              <Link href="/app" onClick={() => setIsMobileMenuOpen(false)} className="inline-flex">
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

        <h1 className="truncate text-sm font-medium text-muted-foreground">
          Olá, <span className="text-foreground">{user?.nome ?? 'Usuário'}</span>
        </h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <div className="flex items-center gap-2">
          <div className="text-xs font-bold sm:text-sm">
            <span className="whitespace-nowrap text-foreground">
              {credits} {credits === 1 ? 'crédito' : 'créditos'}
            </span>
          </div>

          <Link href="/app?state=PAYWALL">
            <Button 
              size="sm" 
              variant="outline" 
              className="h-8 w-8 rounded-full p-0 border-brand/20 bg-brand/5 text-brand hover:bg-brand hover:text-white transition-all shadow-sm"
              aria-label="Adquirir mais créditos"
              title="Adquirir créditos"
            >
              <Plus size={16} strokeWidth={3} />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}




