'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, HelpCircle, LogOut, Moon, Settings, Sun, Wallet } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/brand/Logo';
import { useTheme } from '@/components/providers/ThemeProvider';
import { THEME_PRESET, type ThemePreference } from '@/lib/theme';

export function AppHeader() {
  const user = useAuthStore((s) => s.user);
  const credits = useAuthStore((s) => s.credits);
  const logout = useAuthStore((s) => s.logout);
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const isFocusModeRoute = pathname.startsWith('/app/resumes/') && !pathname.endsWith('/new');
  const isGenerationRoute = pathname === '/app/resumes/new';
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
  const creditsLabel = `${credits} ${credits === 1 ? 'crédito disponível' : 'créditos disponíveis'}`;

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
      <header className="sticky top-0 z-30 bg-background/72 px-3 py-3 backdrop-blur-xl sm:px-4">
        <div className="mx-auto flex w-full max-w-[1700px] items-center justify-between gap-3">
          <Link href="/app/resumes" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground" aria-label="Voltar para curriculos">
            <Logo variant="curriculos" className="h-7 w-auto opacity-90" />
            <div className="mx-1 h-4 w-px bg-border" />
            <span className="text-xs font-medium uppercase tracking-[0.05em] opacity-70">Editor</span>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="h-9 rounded-md px-3.5 text-xs font-bold uppercase tracking-[0.05em] text-muted-foreground hover:bg-surface-hover/55 hover:text-foreground"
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

  if (isGenerationRoute) {
    return (
      <header className="sticky top-0 z-30 bg-background/72 px-3 py-3 backdrop-blur-xl sm:px-4">
        <div className="mx-auto flex w-full max-w-[1700px] items-center justify-between gap-3">
          <Link href="/app/resumes" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground" aria-label="Voltar para curriculos">
            <Logo variant="curriculos" className="h-7 w-auto opacity-90" />
            <div className="mx-1 h-4 w-px bg-border" />
            <span className="text-xs font-medium uppercase tracking-[0.05em] opacity-70">Gerar</span>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="h-9 rounded-md px-3.5 text-xs font-bold uppercase tracking-[0.05em] text-muted-foreground hover:bg-surface-hover/55 hover:text-foreground"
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
    <header className="sticky top-0 z-30 bg-background/72 px-4 py-4 backdrop-blur-xl sm:px-6">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4">
        <Link href="/app/resumes" className="inline-flex items-center transition-opacity hover:opacity-80" aria-label="Ir para curriculos">
          <Logo variant="curriculos" className="h-7 w-auto sm:h-8" />
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <Button
            variant="ghost"
            size="icon-sm"
            className="h-9 w-9 rounded-md text-muted-foreground hover:bg-surface-hover/55 hover:text-foreground"
            onClick={cycleTheme}
            aria-label={`Alternar tema. Tema atual: ${themeLabel}`}
          >
            <ThemeIcon size={16} className="opacity-80" />
          </Button>

          <div className="ml-1 h-5 w-px bg-border/50" />

          <div className="relative ml-1" ref={accountMenuRef}>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={`h-10 gap-2.5 rounded-xl border border-transparent px-3 transition-all hover:border-border/60 hover:bg-surface-hover/60 hover:shadow-sm ${isAccountRoute ? 'border-border/60 bg-surface-hover/45 text-foreground shadow-sm' : ''}`}
              onClick={() => setIsAccountMenuOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={isAccountMenuOpen}
              aria-label="Abrir menu da conta"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand/10 text-[10px] font-bold text-brand">
                {getInitials(user?.nome, user?.email)}
              </div>
              <span className="hidden text-xs font-semibold text-foreground sm:inline">
                {firstName}
              </span>
              <ChevronDown size={14} className={`text-muted-foreground/70 transition-transform ${isAccountMenuOpen ? 'rotate-180' : ''}`} />
            </Button>

            {isAccountMenuOpen ? (
              <div
                role="menu"
                aria-label="Menu da conta"
                className="absolute right-0 top-12 z-50 w-60 rounded-xl border border-border/75 bg-background p-1.5 shadow-lg shadow-black/10"
              >
                <div className="mb-1.5 rounded-lg bg-surface-hover/40 px-3 py-2.5">
                  <p className="text-sm font-semibold text-foreground">{firstName}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{user?.email}</p>
                  <p className="mt-1 text-[11px] font-medium text-brand">{creditsLabel}</p>
                </div>
                <Link
                  href="/app/account?tab=perfil"
                  role="menuitem"
                  className="flex h-9 items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-hover/60 hover:text-foreground"
                  onClick={() => setIsAccountMenuOpen(false)}
                >
                  <Settings size={14} />
                  Perfil e configurações
                </Link>
                <Link
                  href="/app/account?tab=billing&confirmPlans=1&plansSource=header_account_menu"
                  role="menuitem"
                  className="flex h-9 items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-hover/60 hover:text-foreground"
                  onClick={() => setIsAccountMenuOpen(false)}
                >
                  <Wallet size={14} />
                  Pacotes e créditos
                </Link>
                <Link
                  href="/app/account?tab=faq"
                  role="menuitem"
                  className="flex h-9 items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface-hover/60 hover:text-foreground"
                  onClick={() => setIsAccountMenuOpen(false)}
                >
                  <HelpCircle size={14} />
                  Ajuda e dúvidas
                </Link>
                <div className="my-1 h-px bg-border/50" />
                <button
                  type="button"
                  role="menuitem"
                  className="flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-left text-xs font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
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
        </div>
      </div>
    </header>
  );
}
