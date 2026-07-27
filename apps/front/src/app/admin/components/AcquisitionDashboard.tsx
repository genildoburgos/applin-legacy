"use client";

import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { adminRequest } from "../lib/api";
import type { AcquisitionResponse } from "../types";

const PERIODS: Array<7 | 15 | 30> = [7, 15, 30];

function formatMoney(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatPercent(value: number): string {
  return `${(value * 100).toFixed(1).replace(".", ",")}%`;
}

export function AcquisitionDashboard(): ReactElement {
  const [days, setDays] = useState<7 | 15 | 30>(30);
  const [data, setData] = useState<AcquisitionResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await adminRequest<AcquisitionResponse>(`/admin/acquisition?days=${days}`);
        if (!cancelled) setData(response);
      } catch {
        if (!cancelled) setError("Não foi possível carregar aquisição.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();

    return () => {
      cancelled = true;
    };
  }, [days, refreshTick]);

  const summary = data?.summary;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-1">
          {PERIODS.map((period) => (
            <button
              key={period}
              type="button"
              onClick={() => setDays(period)}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                days === period
                  ? "bg-brand text-white"
                  : "text-neutral-600 hover:bg-neutral-50"
              }`}
            >
              {period} dias
            </button>
          ))}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setRefreshTick((current) => current + 1)}
          disabled={loading}
          className="w-full gap-2 sm:w-auto"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Atualizar
        </Button>
      </div>

      {error && (
        <Card className="border-rose-200 bg-rose-50">
          <CardContent className="p-4 text-sm font-semibold text-rose-700">{error}</CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Gerações" value={summary?.totalGenerations ?? 0} helper={`${summary?.identifiedGenerations ?? 0} com origem`} />
        <MetricCard title="Sem atribuição" value={summary?.unattributedGenerations ?? 0} helper="Registros antigos ou incompletos" />
        <MetricCard title="Checkouts" value={summary?.checkouts ?? 0} helper={`${summary?.approvedSales ?? 0} vendas aprovadas`} />
        <MetricCard title="Receita" value={formatMoney(summary?.revenue ?? 0)} helper={`Conversão ${formatPercent(summary?.generationToSaleConversion ?? 0)}`} />
      </div>

      <Card className="shadow-sm border-neutral-200/80">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">Aquisição por origem</CardTitle>
          <CardDescription>Gerações, checkouts e vendas agrupados pela origem provável.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto border-t border-neutral-100">
            <table className="w-full text-left text-xs text-neutral-600">
              <thead className="bg-neutral-50 text-[10px] uppercase text-neutral-500">
                <tr>
                  <th className="px-5 py-3">Origem</th>
                  <th className="px-5 py-3 text-right">Gerações</th>
                  <th className="px-5 py-3 text-right">Checkouts</th>
                  <th className="px-5 py-3 text-right">Vendas</th>
                  <th className="px-5 py-3 text-right">Receita</th>
                  <th className="px-5 py-3 text-right">Conversão</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {(data?.bySource ?? []).map((row) => (
                  <tr key={row.source} className="hover:bg-neutral-50/50">
                    <td className="px-5 py-3.5 font-mono font-semibold text-neutral-800">{row.source}</td>
                    <td className="px-5 py-3.5 text-right font-bold">{row.generations}</td>
                    <td className="px-5 py-3.5 text-right">{row.checkouts}</td>
                    <td className="px-5 py-3.5 text-right">{row.sales}</td>
                    <td className="px-5 py-3.5 text-right font-bold text-neutral-900">{formatMoney(row.revenue)}</td>
                    <td className="px-5 py-3.5 text-right">{formatPercent(row.conversionRate)}</td>
                  </tr>
                ))}
                {!loading && (data?.bySource.length ?? 0) === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-neutral-400">
                      Nenhum dado no período selecionado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-sm border-neutral-200/80">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">Campanhas</CardTitle>
          <CardDescription>Leitura simples por fonte, campanha e conteúdo.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto border-t border-neutral-100">
            <table className="w-full text-left text-xs text-neutral-600">
              <thead className="bg-neutral-50 text-[10px] uppercase text-neutral-500">
                <tr>
                  <th className="px-5 py-3">Fonte</th>
                  <th className="px-5 py-3">Campanha</th>
                  <th className="px-5 py-3">Conteúdo</th>
                  <th className="px-5 py-3 text-right">Gerações</th>
                  <th className="px-5 py-3 text-right">Vendas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {(data?.byCampaign ?? []).map((row) => (
                  <tr key={`${row.source}-${row.campaign}-${row.content}`} className="hover:bg-neutral-50/50">
                    <td className="px-5 py-3.5 font-mono font-semibold text-neutral-800">{row.source}</td>
                    <td className="px-5 py-3.5 font-mono">{row.campaign}</td>
                    <td className="px-5 py-3.5 font-mono">{row.content}</td>
                    <td className="px-5 py-3.5 text-right font-bold">{row.generations}</td>
                    <td className="px-5 py-3.5 text-right">{row.sales}</td>
                  </tr>
                ))}
                {!loading && (data?.byCampaign.length ?? 0) === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-neutral-400">
                      Nenhuma campanha no período selecionado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MetricCard({ title, value, helper }: { title: string; value: string | number; helper: string }): ReactElement {
  return (
    <Card className="shadow-sm border-neutral-200/80">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-neutral-500">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-neutral-900">{value}</div>
        <p className="mt-1 text-[11px] text-neutral-500">{helper}</p>
      </CardContent>
    </Card>
  );
}
