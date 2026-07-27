import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import type { UseAdminDashboardReturn } from "../types";

export function FunnelTab({ dashboard }: { dashboard: UseAdminDashboardReturn }) {
  const {
    transactions,
    excludeCoupons,
    setExcludeCoupons,
    candidates,
    sortedUtmSources
  } = dashboard;

  // Generations = all candidates (or active filters)
  const totalGenerations = candidates.length;

  const paidTx = excludeCoupons
    ? transactions.filter((tx) => !tx.isCoupon)
    : transactions;

  const totalCheckoutIntents = paidTx.length; // total orders initialized
  const totalPurchases = paidTx.filter((tx) => tx.status === "APPROVED_CREDITED").length; // total orders paid

  const intentRate = totalGenerations > 0
    ? ((totalCheckoutIntents / totalGenerations) * 100).toFixed(1)
    : "0.0";

  const purchaseRate = totalGenerations > 0
    ? ((totalPurchases / totalGenerations) * 100).toFixed(1)
    : "0.0";

  const checkoutSuccessRate = totalCheckoutIntents > 0
    ? ((totalPurchases / totalCheckoutIntents) * 100).toFixed(1)
    : "0.0";

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Funnel chart Card */}
      <Card className="lg:col-span-2 shadow-sm border-neutral-200/80">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <CardTitle className="text-lg">Funil de Conversão (Amostra Geral)</CardTitle>
              <CardDescription>Análise visual das etapas desde a otimização gratuita até o pagamento aprovado.</CardDescription>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 border rounded-md bg-white border-neutral-200 text-xs font-medium text-neutral-700">
              <input
                type="checkbox"
                id="funnelExcludeCoupons"
                checked={excludeCoupons}
                onChange={(e) => setExcludeCoupons(e.target.checked)}
                className="rounded border-neutral-300 text-brand focus:ring-brand"
              />
              <label htmlFor="funnelExcludeCoupons" className="cursor-pointer select-none">
                Excluir Vendas por Cupom Admin
              </label>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step 1: Otimização Gratuita (Canvas) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-neutral-700">1. Currículos Otimizados (Canvas)</span>
              <span className="font-mono text-neutral-600 font-bold">{totalGenerations} otimizações</span>
            </div>
            <div className="h-6 w-full bg-neutral-100 rounded-lg overflow-hidden relative">
              <div className="h-full bg-slate-500 rounded-lg flex items-center px-3" style={{ width: "100%" }}>
                <span className="text-[10px] text-white font-bold uppercase tracking-wider">Etapa Inicial: 100%</span>
              </div>
            </div>
          </div>

          {/* Step 2: Clique em Checkout (Intenção) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-neutral-700">2. Clique em Pagar (Checkout Iniciado)</span>
              <span className="font-mono text-neutral-600 font-bold">
                {totalCheckoutIntents} cliques ({intentRate}% de conversão)
              </span>
            </div>
            <div className="h-6 w-full bg-neutral-100 rounded-lg overflow-hidden relative">
              <div className="h-full bg-amber-500 rounded-lg flex items-center px-3" style={{ width: `${Math.min(100, parseFloat(intentRate))}%` }}>
                <span className="text-[10px] text-white font-bold uppercase tracking-wider">
                  {intentRate}%
                </span>
              </div>
            </div>
          </div>

          {/* Step 3: Compra Confirmada (Faturamento) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-neutral-700">3. Download Liberado (Pago)</span>
              <span className="font-mono text-neutral-600 font-bold">
                {totalPurchases} vendas ({purchaseRate}% do funil total)
              </span>
            </div>
            <div className="h-6 w-full bg-neutral-100 rounded-lg overflow-hidden relative">
              <div className="h-full bg-emerald-500 rounded-lg flex items-center px-3" style={{ width: `${Math.min(100, parseFloat(purchaseRate))}%` }}>
                <span className="text-[10px] text-white font-bold uppercase tracking-wider">
                  {purchaseRate}%
                </span>
              </div>
            </div>
          </div>

          {/* Step 4: Taxa de fechamento no checkout */}
          <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
            <h4 className="text-xs text-neutral-500 uppercase font-semibold block mb-1">Aproveitamento de Checkout</h4>
            <div className="flex items-baseline gap-2 mt-1">
              <strong className="text-2xl text-neutral-900">{checkoutSuccessRate}%</strong>
              <span className="text-xs text-neutral-500">dos clientes que clicaram em comprar completaram o pagamento.</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* UTM Sources analytics */}
      <Card className="shadow-sm border-neutral-200/80">
        <CardHeader className="pb-4 border-b border-neutral-100">
          <CardTitle className="text-lg">Origens de Tráfego (UTM)</CardTitle>
          <CardDescription>Volume de vendas e receita agrupados por UTM Source.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {sortedUtmSources.length === 0 ? (
            <p className="text-center py-12 text-sm text-neutral-400">Nenhum dado de UTM registrado ainda.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-[10px] text-neutral-500 bg-neutral-50/80 uppercase border-b border-neutral-100 font-semibold">
                  <tr>
                    <th className="px-4 py-3">Origem (UTM Source)</th>
                    <th className="px-4 py-3 text-center">Vendas</th>
                    <th className="px-4 py-3 text-right">Receita</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {sortedUtmSources.map(({ source, count, revenue }) => (
                    <tr key={source} className="hover:bg-neutral-50/50 transition-colors">
                      <td className="px-4 py-3.5 font-medium text-neutral-800 font-mono break-all max-w-[150px]">
                        {source}
                      </td>
                      <td className="px-4 py-3.5 text-center font-bold text-neutral-700">
                        {count}
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold text-neutral-900">
                        R$ {revenue.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
