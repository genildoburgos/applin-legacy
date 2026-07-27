import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, RefreshCw, DollarSign, CreditCard, ShoppingCart, Percent, Trash2 } from "lucide-react";
import type { AdminTransaction, UseAdminDashboardReturn } from "../types";
import { classifyAttributionSource, formatTouchSummary } from "../lib/attributionDisplay";

function formatTouchLabel(tx: AdminTransaction, kind: "first" | "last"): string {
  const touch = kind === "first" ? tx.firstTouch : tx.lastTouch;
  const source = touch?.utm_source ?? (kind === "last" ? classifyAttributionSource(tx) : undefined);
  const campaign = touch?.utm_campaign ?? (kind === "last" ? tx.utmCampaign : undefined);
  const content = touch?.utm_content ?? (kind === "last" ? tx.utmContent : undefined);

  if (source) {
    return [source, campaign, content].filter(Boolean).join(" / ");
  }
  return formatTouchSummary(touch) ?? "Desconhecido / não capturado";
}

export function TransactionsTab({ dashboard }: { dashboard: UseAdminDashboardReturn }) {
  const {
    transactions,
    searchTransaction,
    setSearchTransaction,
    txStatusFilter,
    setTxStatusFilter,
    excludeCoupons,
    setExcludeCoupons,
    filteredTransactions,
    loading,
    txCursor,
    loadingMoreTx,
    loadTransactions,
    formatDate,
    totalRevenue,
    approvedTx,
    pendingTx,
    handleDeleteTransaction
  } = dashboard;

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case "APPROVED_CREDITED":
        return <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300">Aprovado</Badge>;
      case "PENDING":
        return <Badge className="bg-amber-100 text-amber-800 border-amber-300">Pendente</Badge>;
      case "PROCESSING":
        return <Badge className="bg-blue-100 text-blue-800 border-blue-300">Processando</Badge>;
      case "CREDIT_FAILED":
        return <Badge className="bg-rose-100 text-rose-800 border-rose-300">Falhou</Badge>;
      default:
        return <Badge className="bg-slate-100 text-slate-800 border-slate-300">{status || "Desconhecido"}</Badge>;
    }
  };

  const totalCount = excludeCoupons
    ? transactions.filter((t) => !t.isCoupon).length
    : transactions.length;

  const conversionRate = totalCount > 0
    ? ((approvedTx.length / totalCount) * 100).toFixed(1)
    : "0.0";

  return (
    <div className="flex flex-col gap-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <Card className="shadow-sm border-neutral-200/80">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
              <DollarSign className="h-3 w-3" /> Faturamento Estimado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-neutral-900">
              R$ {totalRevenue.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">
              {excludeCoupons ? "Excluindo cupons admin" : "Vendas aprovadas brutas"}
            </p>
          </CardContent>
        </Card>

        {/* Metric 2 */}
        <Card className="shadow-sm border-neutral-200/80">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
              <CreditCard className="h-3 w-3" /> Vendas Aprovadas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">
              {approvedTx.length}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">Transações aprovadas</p>
          </CardContent>
        </Card>

        {/* Metric 3 */}
        <Card className="shadow-sm border-neutral-200/80">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
              <ShoppingCart className="h-3 w-3" /> Checkouts Pendentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">
              {pendingTx.length}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">Carrinhos abandonados</p>
          </CardContent>
        </Card>

        {/* Metric 4 */}
        <Card className="shadow-sm border-neutral-200/80">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
              <Percent className="h-3 w-3" /> Conversão Checkout
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-sky-600">
              {conversionRate}%
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">De gerados para pagos</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Table Card */}
      <Card className="shadow-sm border-neutral-200/80">
        <CardHeader className="pb-4">
          <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4">
            <div>
              <CardTitle className="text-lg">Transações Registradas</CardTitle>
              <CardDescription>Histórico geral de ordens geradas no Mercado Pago ou Stripe.</CardDescription>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 border rounded-md bg-white border-neutral-200 text-xs font-medium text-neutral-700">
                <input
                  type="checkbox"
                  id="excludeCouponsCheck"
                  checked={excludeCoupons}
                  onChange={(e) => setExcludeCoupons(e.target.checked)}
                  className="rounded border-neutral-300 text-brand focus:ring-brand"
                />
                <label htmlFor="excludeCouponsCheck" className="cursor-pointer select-none">
                  Ocultar Cupons Admin
                </label>
              </div>

              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-neutral-400" />
                <Input
                  placeholder="Buscar por e-mail ou transação..."
                  value={searchTransaction}
                  onChange={(e) => setSearchTransaction(e.target.value)}
                  className="pl-9 w-full sm:w-64"
                />
              </div>

              <div className="flex items-center gap-1.5 border rounded-md px-2.5 bg-white border-neutral-200">
                <SlidersHorizontal className="h-3.5 w-3.5 text-neutral-400" />
                <select
                  value={txStatusFilter}
                  onChange={(e) => setTxStatusFilter(e.target.value as "all" | "APPROVED_CREDITED" | "PENDING" | "PROCESSING" | "CREDIT_FAILED")}
                  className="text-xs font-medium text-neutral-700 bg-transparent border-none outline-none py-1.5 focus:ring-0"
                >
                  <option value="all">Todos os Status</option>
                  <option value="APPROVED_CREDITED">Aprovado</option>
                  <option value="PENDING">Pendente</option>
                  <option value="PROCESSING">Processando</option>
                  <option value="CREDIT_FAILED">Falhou</option>
                </select>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-0">
          {loading && transactions.length === 0 ? (
            <div className="flex items-center justify-center p-12">
              <RefreshCw className="h-6 w-6 animate-spin text-brand" />
            </div>
          ) : (
            <>
              {filteredTransactions.length === 0 ? (
                <div className="text-center py-12 text-neutral-400 border-t border-neutral-100">
                  <p className="font-semibold text-neutral-500">Nenhuma transação encontrada</p>
                  <p className="text-xs text-neutral-400 mt-1">Altere os filtros de busca ou atualize a página.</p>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto border-t border-neutral-100">
                    <table className="w-full text-left border-collapse text-xs text-neutral-600">
                      <thead>
                        <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-semibold">
                          <th className="py-3 px-6 text-center w-28">Status</th>
                          <th className="py-3 px-6">ID do Pedido / Provider</th>
                          <th className="py-3 px-6">Cliente (E-mail)</th>
                          <th className="py-3 px-6">Atribuição</th>
                          <th className="py-3 px-6 text-right">Valor</th>
                          <th className="py-3 px-6 text-center">Tipo</th>
                          <th className="py-3 px-6 text-right">Criação / Atualização</th>
                          <th className="py-3 px-6 text-center w-20">Ações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredTransactions.map((tx) => (
                          <tr
                            key={tx.paymentId}
                            className="border-b border-neutral-100 hover:bg-neutral-50/50 transition-all"
                          >
                            <td className="py-3 px-6 text-center">
                              {getStatusBadge(tx.status)}
                            </td>
                            <td className="py-3 px-6">
                              <span className="font-bold text-neutral-900 block font-mono">{tx.paymentId}</span>
                              <span className="text-[10px] text-neutral-400 uppercase font-semibold">
                                {tx.provider || "Mercado Pago"} {tx.mpPaymentId ? `· MP: ${tx.mpPaymentId}` : ""}
                              </span>
                            </td>
                            <td className="py-3 px-6">
                              <span className="font-medium text-neutral-800 font-mono block">{tx.email || "anonimo@applin.com"}</span>
                              <span className="text-[10px] text-neutral-400 font-mono">ID: {tx.userId || "—"}</span>
                            </td>
                            <td className="py-3 px-6">
                              <span className="block text-[10px] font-semibold uppercase text-neutral-400">First</span>
                              <span className="block max-w-[220px] truncate font-mono text-[11px] text-neutral-700" title={formatTouchLabel(tx, "first")}>
                                {formatTouchLabel(tx, "first")}
                              </span>
                              <span className="mt-1 block text-[10px] font-semibold uppercase text-neutral-400">Last</span>
                              <span className="block max-w-[220px] truncate font-mono text-[11px] text-neutral-700" title={formatTouchLabel(tx, "last")}>
                                {formatTouchLabel(tx, "last")}
                              </span>
                              {(tx.landingPage || tx.referrer) && (
                                <span className="mt-1 block max-w-[220px] truncate text-[10px] text-neutral-400" title={`${tx.landingPage || ""} ${tx.referrer || ""}`}>
                                  {tx.landingPage || "sem landing"} · {tx.referrer || "sem referrer"}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-6 text-right font-bold text-neutral-900">
                              {tx.amount ? `R$ ${tx.amount.toFixed(2)}` : "R$ 0,00"}
                            </td>
                            <td className="py-3 px-6 text-center">
                              {tx.isCoupon ? (
                                <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 text-[10px]">
                                  Cupom Admin
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="bg-sky-50 text-sky-700 border-sky-200 text-[10px]">
                                  Venda Direta
                                </Badge>
                              )}
                            </td>
                            <td className="py-3 px-6 text-right text-neutral-500 whitespace-nowrap">
                              <span className="block">Criado: {formatDate(tx.createdAt)}</span>
                              <span className="block text-[10px] text-neutral-400">Pago: {formatDate(tx.updatedAt)}</span>
                            </td>
                            <td className="py-3 px-6 text-center">
                              <Button
                                variant="ghost"
                                size="xs"
                                onClick={() => {
                                  if (window.confirm("Deseja realmente excluir esta transação?")) {
                                    void handleDeleteTransaction(tx.paymentId);
                                  }
                                }}
                                className="h-8 w-8 p-0 text-neutral-400 hover:text-rose-600 hover:bg-rose-50"
                                title="Excluir Transação"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Load More */}
                  {txCursor && (
                    <div className="flex justify-center py-4 border-t border-neutral-100">
                      <Button
                        variant="outline"
                        onClick={() => void loadTransactions(txCursor, true)}
                        disabled={loadingMoreTx}
                        className="flex items-center gap-2 text-sm font-medium"
                      >
                        {loadingMoreTx ? (
                          <>
                            <RefreshCw className="h-4 w-4 animate-spin" />
                            Carregando...
                          </>
                        ) : (
                          "Carregar mais"
                        )}
                      </Button>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
