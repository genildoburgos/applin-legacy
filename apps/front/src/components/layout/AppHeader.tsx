'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, Monitor, Moon, Sun, Wallet } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { usePolling } from '@/hooks/usePolling';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/brand/Logo';
import { useTheme } from '@/components/providers/ThemeProvider';
import { THEME_PRESET, type ThemePreference } from '@/lib/theme';

export function AppHeader() {
  const user = useAuthStore((s) => s.user);
  const credits = useAuthStore((s) => s.credits);
  const fetchCredits = useAuthStore((s) => s.fetchCredits);
  const logout = useAuthStore((s) => s.logout);
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const isFocusModeRoute = pathname.startsWith('/app/resumes/') && !pathname.endsWith('/new');
  const isSettingsRoute = pathname.startsWith('/app/account');
  const billingHref = isSettingsRoute
    ? '/app/account?tab=billing'
    : '/app/account?tab=billing&confirmPlans=1&plansSource=header_credits';
  const ThemeIcon = theme === THEME_PRESET.OBSIDIAN ? Moon : theme === THEME_PRESET.LIGHT ? Sun : Monitor;
  const themeLabel = theme === THEME_PRESET.OBSIDIAN ? 'Obsidian' : theme === THEME_PRESET.LIGHT ? 'Claro' : 'Sistema';

  const cycleTheme = () => {
    const sequence: ThemePreference[] = [
      THEME_PRESET.OBSIDIAN,
      THEME_PRESET.LIGHT,
      THEME_PRESET.SYSTEM,
    ];
    const currentIndex = sequence.indexOf(theme);
    const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % sequence.length;
    setTheme(sequence[nextIndex]);
  };

  usePolling(
    async () => {
      await fetchCredits();
    },
    {
      enabled: !!user,
      strategy: 60000,
    }
  );

  const getInitials = (name?: string, email?: string) => {
    if (name) return name.substring(0, 2).toUpperCase();
    if (email) return email.substring(0, 2).toUpperCase();
    return 'US';
  };

  if (isFocusModeRoute) {
    return (
      <header className="sticky top-0 z-30 bg-background/72 px-3 py-2.5 backdrop-blur-xl sm:px-4">
        <div className="mx-auto flex w-full max-w-[1700px] items-center justify-between gap-2">
          <Link href="/app/resumes" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground" aria-label="Voltar para curriculos">
            <Logo className="h-6 w-auto opacity-90" />
            <div className="mx-1 h-4 w-px bg-border" />
            <span className="text-xs font-medium uppercase tracking-widest opacity-70">Editor</span>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 rounded-md px-3 text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-surface-hover/55 hover:text-foreground"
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
          <Link
            href={billingHref}
            className="hidden h-8 items-center gap-2 rounded-lg border border-border/80 bg-surface/70 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/12 hover:text-primary sm:inline-flex"
            aria-label={`${credits} creditos`}
          >
            <Wallet size={13} className="opacity-60" />
            <span>{credits} {credits === 1 ? 'credito' : 'creditos'}</span>
          </Link>

          <Button asChild variant="ghost" size="sm" className="h-8 gap-2 rounded-md px-2 hover:bg-surface-hover/55">
            <Link href="/app/account">
              <div className="flex h-5 w-5 items-center justify-center rounded bg-primary/20 text-[9px] font-bold text-primary">
                {getInitials(user?.nome, user?.email)}
              </div>
              <span className="hidden text-[11px] font-semibold text-muted-foreground sm:inline-block">
                {user?.nome ? user.nome.split(' ')[0] : 'Conta'}
              </span>
            </Link>
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            className="h-8 w-8 rounded-md text-muted-foreground hover:bg-surface-hover/55 hover:text-foreground"
            onClick={cycleTheme}
            aria-label={`Alternar tema. Tema atual: ${themeLabel}`}
          >
            <ThemeIcon size={15} className="opacity-70" />
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            className="h-8 w-8 rounded-md text-muted-foreground hover:bg-surface-hover/55 hover:text-destructive"
            onClick={() => logout()}
            aria-label="Sair"
          >
            <LogOut size={15} className="opacity-70" />
          </Button>
        </div>
      </div>
    </header>
  );
}
