'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, LogOut, Moon, Settings, Sun, User, Wallet } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/brand/Logo';
import { useTheme } from '@/components/providers/ThemeProvider';
import { THEME_PRESET, type ThemePreference } from '@/lib/theme';

export function AppHeader() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const isFocusModeRoute = pathname.startsWith('/app/resumes/') && !pathname.endsWith('/new');
  const isAccountRoute = pathname.startsWith('/app/account');
  const ThemeIcon = theme === THEME_PRESET.OBSIDIAN ? Moon : Sun;
  const themeLabel = theme === THEME_PRESET.OBSIDIAN ? 'Obsidian' : 'Claro';

  const cycleTheme = () => {
    const nextTheme: ThemePreference =
      theme === THEME_PRESET.OBSIDIAN ? THEME_PRESET.LIGHT : THEME_PRESET.OBSIDIAN;
    setTheme(nextTheme);
  };

  const getInitials = (name?: string, email?: string) => {
    if (name) return name.substring(0, 2).toUpperCase();
    if (email) return email.substring(0, 2).toUpperCase();
    return 'US';
  };
  const firstName = user?.nome ? user.nome.split(' ')[0] : 'Conta';

  useEffect(() => {
    if (!isAccountMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!accountMenuRef.current?.contains(event.target as Node)) {
        setIsAccountMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsAccountMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAccountMenuOpen]);

  if (isFocusModeRoute) {
    return (
      <header className="sticky top-0 z-30 bg-background/72 px-3 py-2.5 backdrop-blur-xl sm:px-4">
        <div className="mx-auto flex w-full max-w-[1700px] items-center justify-between gap-2">
          <Link href="/app/resumes" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground" aria-label="Voltar para curriculos">
            <Logo className="h-6 w-auto opacity-90" />
            <div className="mx-1 h-4 w-px bg-border" />
            <span className="text-xs font-medium uppercase tracking-[0.05em] opacity-70">Editor</span>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 rounded-md px-3 text-[11px] font-bold uppercase tracking-[0.05em] text-muted-foreground hover:bg-surface-hover/55 hover:text-foreground"
            onClick={cycleTheme}
            aria-label={`Alternar tema. Tema atual: ${themeLabel}`}
          >
            <ThemeIcon size={14} className="mr-2" />
            Tema
          </Button>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 bg-background/72 px-4 py-3 backdrop-blur-xl sm:px-6">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4">
        <Link href="/app/resumes" className="inline-flex items-center transition-opacity hover:opacity-80" aria-label="Ir para curriculos">
          <Logo className="h-6 w-auto sm:h-7" />
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <div className="relative" ref={accountMenuRef}>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={`h-8 gap-2 rounded-md px-2 hover:bg-surface-hover/55 ${isAccountRoute ? 'bg-surface-hover/45 text-foreground' : ''}`}
              onClick={() => setIsAccountMenuOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={isAccountMenuOpen}
              aria-label="Abrir menu da conta"
            >
              <div className="flex h-5 w-5 items-center justify-center rounded bg-muted text-[9px] font-bold text-text-secondary">
                {getInitials(user?.nome, user?.email)}
              </div>
              <span className="text-[11px] font-semibold text-muted-foreground">
                Conta
              </span>
              <ChevronDown size={14} className={`text-muted-foreground transition-transform ${isAccountMenuOpen ? 'rotate-180' : ''}`} />
            </Button>

            {isAccountMenuOpen ? (
              <div
                role="menu"
                aria-label="Menu da conta"
                className="absolute right-0 top-10 z-50 w-56 rounded-xl border border-border/75 bg-background/95 p-1.5 shadow-xl backdrop-blur-sm"
              >
                <div className="mb-1 px-2 py-1.5">
                  <p className="text-xs font-semibold text-foreground">{firstName}</p>
                  <p className="text-[11px] text-muted-foreground">Gerencie sua conta</p>
                </div>
                <Link
                  href="/app/account"
                  role="menuitem"
                  className="flex h-9 items-center gap-2 rounded-lg px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-hover/60 hover:text-foreground"
                  onClick={() => setIsAccountMenuOpen(false)}
                >
                  <User size={14} />
                  Meu perfil
                </Link>
                <Link
                  href="/app/account?tab=perfil"
                  role="menuitem"
                  className="flex h-9 items-center gap-2 rounded-lg px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-hover/60 hover:text-foreground"
                  onClick={() => setIsAccountMenuOpen(false)}
                >
                  <Settings size={14} />
                  Configurações
                </Link>
                <Link
                  href="/app/account?tab=billing&confirmPlans=1&plansSource=header_account_menu"
                  role="menuitem"
                  className="flex h-9 items-center gap-2 rounded-lg px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-hover/60 hover:text-foreground"
                  onClick={() => setIsAccountMenuOpen(false)}
                >
                  <Wallet size={14} />
                  Faturamento
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  className="mt-1 flex h-9 w-full items-center gap-2 rounded-lg px-2 text-left text-xs font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => {
                    setIsAccountMenuOpen(false);
                    logout();
                  }}
                >
                  <LogOut size={14} />
                  Sair
                </button>
              </div>
            ) : null}
          </div>

          <Button
            variant="ghost"
            size="icon-sm"
            className="h-8 w-8 rounded-md text-muted-foreground hover:bg-surface-hover/55 hover:text-foreground"
            onClick={cycleTheme}
            aria-label={`Alternar tema. Tema atual: ${themeLabel}`}
          >
            <ThemeIcon size={15} className="opacity-70" />
          </Button>

        </div>
      </div>
    </header>
  );
}
