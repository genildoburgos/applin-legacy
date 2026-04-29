'use client';

import { useAuthStore } from '@/store/authStore';
import { Coins, Clock } from 'lucide-react';

export function AppHeader() {
  const user = useAuthStore((s) => s.user);
  const credits = useAuthStore((s) => s.credits);
  const creditsExpiry = useAuthStore((s) => s.creditsExpiry);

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
    <header className="flex h-16 items-center justify-between border-b border-border bg-background px-8">
      <div className="flex items-center gap-4">
        <h1 className="text-sm font-medium text-muted-foreground">
          Olá, <span className="text-foreground">{user?.nome ?? 'Usuário'}</span>
        </h1>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3 text-sm font-medium">
          <div className="flex items-center gap-1.5">
            <Coins size={16} className="text-brand" />
            <span>{credits} {credits === 1 ? 'crédito' : 'créditos'}</span>
          </div>
          
          {expiryInfo && (
            <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full border ${
              expiryInfo.isUrgent 
                ? 'bg-amber-500/10 border-amber-500/20 text-amber-600' 
                : 'bg-muted border-border text-muted-foreground'
            }`}>
              <Clock size={12} />
              <span className="text-[10px] font-bold uppercase">{expiryInfo.label}</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
