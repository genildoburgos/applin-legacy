'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/brand/Logo';
import {
  PlusCircle,
  Files,
  CreditCard,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/authStore';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useState } from 'react';

export const sidebarItems = [
  {
    label: 'Gerar currículo',
    icon: PlusCircle,
    href: '/app?state=GENERATING',
    state: 'GENERATING',
    activeStates: ['GENERATING', 'ANALYZING', 'RENDERING', 'BOOTSTRAPPING'],
  },
  {
    label: 'Meus currículos',
    icon: Files,
    href: '/app?state=RESUME_LIST',
    state: 'RESUME_LIST',
    activeStates: ['RESUME_LIST', 'REVIEW_MODE', 'RESUME_PREVIEW', 'FINAL_GEN', 'EMPTY_STATE'],
  },
  {
    label: 'Créditos',
    icon: CreditCard,
    href: '/app?state=PAYWALL',
    state: 'PAYWALL',
    activeStates: ['PAYWALL'],
  },
  {
    label: 'Configurações',
    icon: Settings,
    href: '/app?state=SETTINGS',
    state: 'SETTINGS',
    activeStates: ['SETTINGS'],
  },
];

interface AppNavigationLinksProps {
  isCollapsed?: boolean;
  onNavigate?: () => void;
  className?: string;
}

export function AppNavigationLinks({
  isCollapsed = false,
  onNavigate,
  className,
}: AppNavigationLinksProps) {
  const searchParams = useSearchParams();
  const fsmState = useCurriculosFlowStore((s) => s.fsmState);
  const resetFlow = useCurriculosFlowStore((s) => s.resetFlow);
  const currentState = searchParams.get('state') || fsmState;

  return (
    <nav className={cn('flex flex-1 flex-col gap-2 px-4', className)} aria-label="Navegacao do app">
      {sidebarItems.map((item) => {
        const isActive = item.activeStates.includes(currentState as string) || item.state === currentState;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => {
              if (item.state === 'GENERATING') {
                resetFlow();
              }
              onNavigate?.();
            }}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground',
              isActive ? 'bg-accent text-accent-foreground' : 'text-muted-foreground',
            )}
          >
            <item.icon size={20} />
            {!isCollapsed && <span>{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppSidebar() {
  const logout = useAuthStore((s) => s.logout);
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        'relative hidden h-full flex-col border-r border-border bg-card transition-all duration-300 md:flex',
        isCollapsed ? 'md:w-20' : 'md:w-64',
      )}
    >
      <div className="flex h-16 items-center justify-between px-6">
        {!isCollapsed && (
          <Link href="/app" className="flex items-center gap-2">
            <Logo className="h-8 w-auto" />
          </Link>
        )}
        {isCollapsed && (
          <Link href="/app" className="mx-auto flex items-center justify-center">
            <Logo className="h-8 w-auto" />
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="absolute -right-3 top-20 hidden h-6 w-6 rounded-full border border-border bg-background lg:flex"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </Button>
      </div>

      <AppNavigationLinks isCollapsed={isCollapsed} className="mt-8" />

      <div className="mt-auto border-t border-border p-4">
        <Button
          variant="ghost"
          className={cn(
            'w-full justify-start gap-3 px-3 text-muted-foreground hover:text-destructive',
            isCollapsed && 'justify-center',
          )}
          onClick={() => logout()}
        >
          <LogOut size={20} />
          {!isCollapsed && <span>Sair</span>}
        </Button>
      </div>
    </aside>
  );
}
