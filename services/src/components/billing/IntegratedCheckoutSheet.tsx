'use client';

import { Maximize2, ShieldCheck, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex h-[90vh] w-[95vw] max-w-5xl flex-col gap-0 overflow-hidden rounded-2xl p-0"
      >
        {/* Header */}
        <DialogHeader className="flex flex-row items-center justify-between border-b border-border/50 px-6 py-4">
          <div className="space-y-0.5">
            <DialogTitle className="text-lg font-semibold">Checkout seguro</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Finalize o pagamento com segurança sem sair da plataforma.
            </DialogDescription>
            <p className="text-xs text-muted-foreground">
              Finalize sua recarga sem sair da plataforma.
              {preferenceId ? (
                <span className="ml-2 text-muted-foreground/60">Pedido: {preferenceId}</span>
              ) : null}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => onOpenChange(false)}
            className="h-8 w-8 shrink-0 rounded-lg"
          >
            <X size={18} />
            <span className="sr-only">Fechar</span>
          </Button>
        </DialogHeader>

        {/* Iframe area */}
        <div className="min-h-0 flex-1 bg-muted/30 p-4">
          {checkoutUrl ? (
            <iframe
              title="Checkout Mercado Pago"
              src={checkoutUrl}
              className="h-full w-full rounded-xl border border-border bg-white shadow-sm"
              allow="payment; clipboard-read; clipboard-write"
              referrerPolicy="origin"
            />
          ) : (
            <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground">
              Preparando checkout...
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-border/50 px-6 py-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-green-600" />
            Pagamento processado via Mercado Pago.
          </div>
          {checkoutUrl ? (
            <Button asChild variant="brand" size="sm" className="h-9 gap-2 px-5 text-xs font-bold uppercase tracking-wide">
              <a href={checkoutUrl} target="_self" rel="noreferrer">
                <Maximize2 className="h-3.5 w-3.5" />
                Abrir em tela cheia
              </a>
            </Button>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
