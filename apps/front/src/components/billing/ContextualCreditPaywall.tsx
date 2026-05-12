'use client';

import { AlertTriangle, Bot, LayoutTemplate } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { BillingCreditsSection } from '@/components/billing/BillingCreditsSection';
import { BillingOffer } from '@/lib/billing';

type PaywallReason = 'gemini' | 'harvard';

interface ContextualCreditPaywallProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reason: PaywallReason;
  credits: number;
  creditsExpiry: string | null;
  offers: BillingOffer[];
  isLoadingOffers: boolean;
  offersError: string | null;
  isProcessingPackage: string | null;
  onBuyPackage: (packageId: string) => void;
}

const reasonMap: Record<PaywallReason, { title: string; description: string; icon: typeof Bot }> = {
  gemini: {
    title: 'Créditos insuficientes para otimização com IA',
    description: 'A chamada da API Gemini requer créditos ativos. Faça uma recarga rápida para continuar do ponto onde você parou.',
    icon: Bot,
  },
  harvard: {
    title: 'Créditos insuficientes para renderizar o modelo Harvard',
    description: 'Para gerar o preview no template Harvard, faça uma recarga agora sem sair do editor.',
    icon: LayoutTemplate,
  },
};

export function ContextualCreditPaywall({
  open,
  onOpenChange,
  reason,
  credits,
  creditsExpiry,
  offers,
  isLoadingOffers,
  offersError,
  isProcessingPackage,
  onBuyPackage,
}: ContextualCreditPaywallProps) {
  const reasonData = reasonMap[reason];
  const ReasonIcon = reasonData.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] w-[96vw] max-w-4xl overflow-y-auto border-border/70 bg-background p-0 shadow-none">
        <DialogHeader className="border-b border-border/50 px-5 py-4">
          <DialogTitle className="flex items-start gap-2 text-base font-semibold">
            <AlertTriangle className="mt-0.5 h-4 w-4 text-brand" />
            <span>{reasonData.title}</span>
          </DialogTitle>
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-border/60 bg-muted/10 p-3 text-sm text-muted-foreground">
            <ReasonIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
            <p>{reasonData.description}</p>
          </div>
        </DialogHeader>

        <div className="px-4 py-4 sm:px-5">
          <BillingCreditsSection
            compact
            credits={credits}
            creditsExpiry={creditsExpiry}
            offers={offers}
            isLoadingOffers={isLoadingOffers}
            offersError={offersError}
            isProcessingPackage={isProcessingPackage}
            onBuyPackage={onBuyPackage}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
