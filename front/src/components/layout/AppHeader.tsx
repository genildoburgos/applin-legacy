'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { Coins, Clock, LogOut, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Logo } from '@/components/brand/Logo';
import { AppNavigationLinks } from '@/components/layout/AppSidebar';

export function AppHeader() {
  const user = useAuthStore((s) => s.user);
  const credits = useAuthStore((s) => s.credits);
  const creditsExpiry = useAuthStore((s) => s.creditsExpiry);
  const logout = useAuthStore((s) => s.logout);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const getExpiryInfo = () => {
    if (!creditsExpiry) return null;
    const expiryDate = new Date(creditsExpiry);
    if (Number.isNaN(expiryDate.getTime())) return null;
    const now = new Date();
    const diffTime = expiryDate.getTime() - now.getTime();
    const msPerDay = 1000 * 60 * 60 * 24;
    const diffDays = Math.ceil(diffTime / msPerDay);

    if (diffDays <= 0) return { label: 'Expirado', isUrgent: true };
    if (diffTime < 3 * msPerDay) return { label: `${diffDays}d`, isUrgent: true };
    return { label: `${diffDays}d`, isUrgent: false };
  };

  const expiryInfo = getExpiryInfo();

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
          Ola, <span className="text-foreground">{user?.nome ?? 'Usuario'}</span>
        </h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <div className="flex items-center gap-2 text-xs font-medium sm:gap-3 sm:text-sm">
          <div className="flex items-center gap-1.5">
            <Coins size={16} className="text-brand" />
            <span className="whitespace-nowrap">
              {credits} {credits === 1 ? 'crédito' : 'créditos'}
            </span>
          </div>

          {expiryInfo && (
            <div
              className={`flex items-center gap-1 rounded-full border px-2 py-0.5 ${
                expiryInfo.isUrgent
                  ? 'border-amber-500/20 bg-amber-500/10 text-amber-600'
                  : 'border-border bg-muted text-muted-foreground'
              }`}
            >
              <Clock size={12} />
              <span className="text-[10px] font-bold uppercase">{expiryInfo.label}</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
