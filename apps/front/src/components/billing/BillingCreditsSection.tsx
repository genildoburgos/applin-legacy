'use client';

import { Coins, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BillingOffer, formatCreditsExpiry, formatCurrency } from '@/lib/billing';
import { BillingHistory } from '@/components/app/BillingHistory';

interface BillingCreditsSectionProps {
  credits: number;
  creditsExpiry: string | null;
  offers: BillingOffer[];
  isLoadingOffers: boolean;
  offersError: string | null;
  isProcessingPackage: string | null;
  onBuyPackage: (packageId: string) => void;
  compact?: boolean;
}

export function BillingCreditsSection({
  credits,
  creditsExpiry,
  offers,
  isLoadingOffers,
  offersError,
  isProcessingPackage,
  onBuyPackage,
  compact = false,
}: BillingCreditsSectionProps) {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 xl:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)]">
        <Card className="border-border/60 shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold">Saldo atual</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-border/70 bg-muted/20 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Créditos disponíveis</p>
                  <p className="mt-1 text-3xl font-semibold text-foreground">{credits}</p>
                </div>
                <span className="rounded-full border border-border/60 bg-background px-3 py-1 text-xs text-muted-foreground">
                  1 crédito = 1 currículo
                </span>
              </div>
            </div>
            <div className="rounded-lg border border-border/70 bg-background p-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Validade (TTL)</p>
              <p className="mt-1 text-sm font-medium text-foreground">{formatCreditsExpiry(creditsExpiry)}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold">Pacotes para recarga</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingOffers ? (
              <div className="flex h-[220px] items-center justify-center text-sm text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Carregando pacotes...
              </div>
            ) : offersError ? (
              <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
                {offersError}
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {offers.map((offer) => (
                  <article
                    key={offer.id}
                    className={`rounded-lg border p-4 ${offer.isBestValue ? 'border-brand/40 bg-background' : 'border-border/70 bg-muted/10'}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                          {offer.title}
                        </p>
                        <p className={`mt-2 font-semibold tracking-tight text-foreground ${offer.isBestValue ? 'text-3xl' : 'text-2xl'}`}>
                          {formatCurrency(offer.price)}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">{offer.credits} créditos</p>
                      </div>
                      {offer.isBestValue ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-brand/30 bg-brand/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-brand">
                          <Sparkles className="h-3 w-3" />
                          Melhor custo
                        </span>
                      ) : null}
                    </div>

                    {offer.discountPercent > 0 ? (
                      <p className="mt-3 text-xs font-medium text-emerald-500">
                        {offer.discountPercent}% de economia vs pacote básico
                      </p>
                    ) : (
                      <p className="mt-3 text-xs text-muted-foreground">Sem desconto acumulado</p>
                    )}

                    <Button
                      type="button"
                      variant="brand"
                      className="mt-4 h-9 w-full rounded-md text-xs font-semibold uppercase tracking-wide"
                      onClick={() => onBuyPackage(offer.id)}
                      disabled={isProcessingPackage !== null}
                    >
                      {isProcessingPackage === offer.id ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processando
                        </>
                      ) : (
                        <>
                          <Coins className="mr-2 h-4 w-4" />
                          Comprar Créditos
                        </>
                      )}
                    </Button>
                  </article>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {!compact ? (
        <Card className="border-border/60 shadow-none">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Histórico de compras</CardTitle>
          </CardHeader>
          <CardContent>
            <BillingHistory />
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
