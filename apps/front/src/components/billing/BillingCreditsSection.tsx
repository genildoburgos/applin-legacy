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
      <Card className="border-border/60 shadow-none">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold">Planos de currículos adaptados</CardTitle>
          <p className="text-xs text-muted-foreground">
            {credits} {credits === 1 ? 'crédito disponível' : 'créditos disponíveis'} • {formatCreditsExpiry(creditsExpiry)}
          </p>
        </CardHeader>
        <CardContent>
          {isLoadingOffers ? (
            <div className="flex h-[220px] items-center justify-center text-sm text-muted-foreground">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Carregando planos...
            </div>
          ) : offersError ? (
            <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
              {offersError}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {offers.map((offer) => {
                const isPopular = offer.id === 'pack_popular';
                return (
                  <article
                    key={offer.id}
                    className={`rounded-lg border p-5 ${isPopular ? 'border-brand/40 bg-background' : 'border-border/70 bg-muted/10'}`}
                  >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      {offer.title}
                    </p>
                    {isPopular ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-brand/30 bg-brand/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-brand">
                        <Sparkles className="h-3 w-3" />
                        Mais escolhido
                      </span>
                    ) : null}
                  </div>

                  {/* Credits - primary focus */}
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className={`font-bold tracking-tight text-foreground ${isPopular ? 'text-4xl' : 'text-3xl'}`}>
                      {offer.credits}
                    </span>
                    <span className="text-sm font-medium text-muted-foreground">
                      {offer.credits === 1 ? 'crédito' : 'créditos'}
                    </span>
                  </div>

                  {/* Price - secondary */}
                  <p className="mt-2 text-sm text-muted-foreground">
                    por <span className="font-semibold text-foreground">{formatCurrency(offer.price)}</span>
                  </p>

                  {offer.discountPercent > 0 ? (
                    <p className="mt-2 text-xs font-medium text-emerald-500">
                      {offer.discountPercent}% de economia vs plano de entrada
                    </p>
                  ) : (
                    <p className="mt-2 text-xs text-muted-foreground">Preço beta ativo</p>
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
                        {offer.credits === 1 ? 'Gerar 1 currículo' : `Comprar ${offer.credits} créditos`}
                      </>
                    )}
                  </Button>
                  </article>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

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
