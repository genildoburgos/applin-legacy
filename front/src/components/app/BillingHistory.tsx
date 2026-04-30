'use client';

import { useEffect, useState, useCallback } from 'react';
import { billingService } from '@/services/billing.service';
import { BillingHistoryItem } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Loader2, Receipt, AlertCircle, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

type BadgeVariant = 'default' | 'secondary' | 'outline' | 'destructive';

const STATUS_MAP: Record<string, { label: string; variant: BadgeVariant; className?: string }> = {
  approved: { label: 'Pago', variant: 'default', className: 'bg-green-500 hover:bg-green-600' },
  paid: { label: 'Pago', variant: 'default', className: 'bg-green-500 hover:bg-green-600' },
  completed: { label: 'Pago', variant: 'default', className: 'bg-green-500 hover:bg-green-600' },
  APPROVED_CREDITED: { label: 'Pago', variant: 'default', className: 'bg-green-500 hover:bg-green-600' },
  pending: { label: 'Pendente', variant: 'secondary' },
  in_process: { label: 'Em processamento', variant: 'secondary' },
  PROCESSING: { label: 'Processando', variant: 'secondary' },
  failed: { label: 'Falhou', variant: 'destructive' },
  rejected: { label: 'Rejeitado', variant: 'destructive' },
  cancelled: { label: 'Cancelado', variant: 'outline' },
  canceled: { label: 'Cancelado', variant: 'outline' },
  refunded: { label: 'Reembolsado', variant: 'outline' },
  chargeback: { label: 'Contestação', variant: 'destructive' },
};

export function BillingHistory() {
  const [items, setItems] = useState<BillingHistoryItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefetching, setIsRefetching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async (cursor?: string) => {
    try {
      if (cursor) setIsRefetching(true);
      else setIsLoading(true);

      setError(null);
      const response = await billingService.getHistory(10, cursor);

      if (cursor) {
        setItems((prev) => [...prev, ...response.items]);
      } else {
        setItems(response.items);
      }
      setNextCursor(response.nextCursor);
    } catch (err) {
      console.error('Failed to load billing history', err);
      setError('Não foi possível carregar o histórico de compras.');
    } finally {
      setIsLoading(false);
      setIsRefetching(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const formatDate = (timestamp: number) => {
    if (!timestamp) return '-';
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(timestamp));
  };

  const formatUnknownStatus = (status: string) =>
    status
      .toLowerCase()
      .split('_')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');

  const getStatusBadge = (status: string) => {
    const config = STATUS_MAP[status] || { label: formatUnknownStatus(status), variant: 'outline' as const };

    return (
      <Badge variant={config.variant} className={config.className}>
        {config.label}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Receipt size={20} className="text-brand" />
          <h3 className="text-lg font-bold tracking-tight text-foreground">Histórico de transações</h3>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="space-y-3">
            {[...Array(4)].map((_, idx) => (
              <div key={idx} className="h-10 w-full animate-pulse rounded-md bg-muted" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center space-y-4 rounded-xl border border-destructive/20 bg-destructive/5">
        <AlertCircle className="h-10 w-10 text-destructive" />
        <div className="space-y-1">
          <p className="font-bold text-destructive">{error}</p>
          <p className="text-sm text-muted-foreground">Tente atualizar a página em alguns instantes.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => loadHistory()}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center space-y-4 rounded-2xl border-2 border-dashed border-border bg-muted/30">
        <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
          <Receipt size={32} />
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-foreground">Nenhuma compra registrada.</h4>
          <p className="text-sm text-muted-foreground max-w-[280px]">
            Suas transações aparecerão aqui assim que você adquirir seu primeiro pacote.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Receipt size={20} className="text-brand" />
        <h3 className="text-lg font-bold tracking-tight text-foreground">Histórico de transações</h3>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="px-4 py-3 font-bold text-[10px] uppercase tracking-wider text-muted-foreground">Data</th>
                <th className="px-4 py-3 font-bold text-[10px] uppercase tracking-wider text-muted-foreground">Pacote</th>
                <th className="px-4 py-3 font-bold text-[10px] uppercase tracking-wider text-muted-foreground">Créditos</th>
                <th className="px-4 py-3 font-bold text-[10px] uppercase tracking-wider text-muted-foreground text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((item) => (
                <tr key={item.paymentId} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-4 text-xs font-medium text-muted-foreground whitespace-nowrap">
                    {formatDate(item.createdAt)}
                  </td>
                  <td className="px-4 py-4 font-semibold text-sm">
                    {item.packageTitle || 'Compra Avulsa'}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1.5 font-bold text-brand">
                      +{item.credits}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right">
                    {getStatusBadge(item.status)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {nextCursor && (
          <div className="p-4 border-t border-border bg-muted/10 flex justify-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => loadHistory(nextCursor)}
              disabled={isRefetching}
              className="text-xs font-bold uppercase tracking-widest gap-2"
            >
              {isRefetching ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <>
                  Carregar mais
                  <ChevronDown size={14} />
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
