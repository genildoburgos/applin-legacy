'use client';

import { useAuthStore } from '@/store/authStore';
import { Badge } from '@/components/ui/badge';
import { Coins } from 'lucide-react';

export function AppHeader() {
  const user = useAuthStore((s) => s.user);
  const credits = useAuthStore((s) => s.credits);
  const accountPlan = useAuthStore((s) => s.accountPlan);

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-background px-8">
      <div className="flex items-center gap-4">
        <h1 className="text-sm font-medium text-muted-foreground">
          Olá, <span className="text-foreground">{user?.nome ?? 'Usuário'}</span>
        </h1>
        {accountPlan && (
          <Badge variant="outline" className="bg-brand/10 text-brand border-brand/20">
            Plano {accountPlan}
          </Badge>
        )}
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Coins size={16} className="text-brand" />
          <span>{credits} créditos</span>
        </div>
      </div>
    </header>
  );
}
