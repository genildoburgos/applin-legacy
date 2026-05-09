'use client';

import { ExternalLink, ShieldCheck } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';

interface IntegratedCheckoutSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  checkoutUrl: string | null;
  preferenceId?: string | null;
}

export function IntegratedCheckoutSheet({
  open,
  onOpenChange,
  checkoutUrl,
  preferenceId,
}: IntegratedCheckoutSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full border-l border-border bg-background p-0 sm:max-w-[560px]"
        showCloseButton={false}
      >
        <div className="flex h-full min-h-0 flex-col">
          <SheetHeader className="border-b border-border/50 px-5 py-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <SheetTitle className="text-base font-semibold">Checkout seguro</SheetTitle>
                <p className="text-xs text-muted-foreground">
                  Finalize sua recarga sem sair da plataforma.
                </p>
                {preferenceId ? (
                  <p className="text-[11px] text-muted-foreground/70">Pedido: {preferenceId}</p>
                ) : null}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
                className="h-8"
              >
                Fechar
              </Button>
            </div>
          </SheetHeader>

          <div className="min-h-0 flex-1 bg-muted/10 p-3">
            {checkoutUrl ? (
              <iframe
                title="Checkout Mercado Pago"
                src={checkoutUrl}
                className="h-full min-h-[560px] w-full rounded-lg border border-border bg-white"
                allow="payment; clipboard-read; clipboard-write"
                referrerPolicy="origin"
              />
            ) : (
              <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
                Preparando checkout...
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-border/50 px-4 py-3">
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5" />
              Pagamento processado via Mercado Pago.
            </div>
            {checkoutUrl ? (
              <Button asChild variant="ghost" size="sm" className="h-7 text-[11px]">
                <a href={checkoutUrl} target="_self" rel="noreferrer">
                  Abrir em tela cheia
                  <ExternalLink className="ml-1 h-3.5 w-3.5" />
                </a>
              </Button>
            ) : null}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
