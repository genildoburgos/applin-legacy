import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, RefreshCw, Zap } from "lucide-react";
import { TestRecoveryEmailsForm } from "./test-recovery-emails-form";
import type { UseAdminDashboardReturn } from "../types";

export function EmailsTab({ dashboard }: { dashboard: UseAdminDashboardReturn }) {
  const {
    emailStats,
    emailHistory,
    emailHistoryCursor,
    loadingEmailHistory,
    loadingMoreEmailHistory,
    emailHistoryStatusFilter,
    setEmailHistoryStatusFilter,
    searchEmailHistory,
    setSearchEmailHistory,
    loadEmailHistory,
    formatDate
  } = dashboard;

  const filteredHistory = emailHistory.filter((item) => {
    const matchesStatus = emailHistoryStatusFilter === "all" || item.status === emailHistoryStatusFilter;
    const term = searchEmailHistory.toLowerCase();
    const matchesSearch = !term ||
      (item.email || "").toLowerCase().includes(term) ||
      (item.candidateName || "").toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  const getEmailStatusBadge = (status: string) => {
    switch (status) {
      case "SENT":
        return <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300">Enviado</Badge>;
      case "SCHEDULED":
        return <Badge className="bg-amber-100 text-amber-800 border-amber-300">Agendado</Badge>;
      case "CANCELLED":
        return <Badge className="bg-neutral-100 text-neutral-600 border-neutral-300">Cancelado</Badge>;
      case "FAILED":
        return <Badge className="bg-rose-100 text-rose-800 border-rose-300">Falha</Badge>;
      case "PROCESSING":
        return <Badge className="bg-blue-100 text-blue-800 border-blue-300">Processando</Badge>;
      default:
        return <Badge className="bg-slate-100 text-slate-600 border-slate-300">{status}</Badge>;
    }
  };

  const getCampaignTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      paywall_recovery_1: "Recuperação 1",
      paywall_recovery_2: "Recuperação 2",
      paywall_recovery_3: "Recuperação 3",
      paywall_recovery_4: "Recuperação 4",
      paywall_recovery_5: "Recuperação 5",
      paid_customer_usage_check: "Check de Uso",
      paid_customer_feedback: "Feedback Pós-Compra",
      paid_customer_testimonial_request: "Solicitação de Depoimento",
      paid_customer_repurchase_soft: "Recompra (Soft)",
      paid_customer_reactivation: "Reativação",
    };
    return labels[type] ?? type;
  };

  const getCancelReasonLabel = (reason?: string) => {
    const labels: Record<string, string> = {
      payment_approved: "Pagamento aprovado",
      new_resume_generated: "Novo currículo gerado",
      unsubscribed: "Descadastrado",
      manual: "Manual",
    };
    return reason ? (labels[reason] ?? reason) : "—";
  };

  const getInteractionLabel = (answer?: string) => {
    if (!answer) return null;
    const labels: Record<string, { label: string; color: string }> = {
      better: { label: "Melhorou ✓", color: "text-emerald-700 bg-emerald-50 border-emerald-200" },
      same: { label: "Igual", color: "text-neutral-600 bg-neutral-50 border-neutral-200" },
      worse: { label: "Piorou ✗", color: "text-rose-700 bg-rose-50 border-rose-200" },
    };
    const entry = labels[answer];
    return entry ? (
      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${entry.color}`}>
        {entry.label}
      </span>
    ) : (
      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded border bg-neutral-50 border-neutral-200 text-neutral-600">
        {answer}
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Agendados */}
        <Card className="shadow-sm border-neutral-200/80">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Agendados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">
              {emailStats ? emailStats.scheduled : 0}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">Aguardando envio</p>
          </CardContent>
        </Card>

        {/* Card 2: Enviados */}
        <Card className="shadow-sm border-neutral-200/80">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Enviados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">
              {emailStats ? emailStats.sent : 0}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">E-mails entregues</p>
          </CardContent>
        </Card>

        {/* Card 3: Convertidos */}
        <Card className="shadow-sm border-neutral-200/80">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Convertidos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-sky-600">
              {emailStats ? emailStats.cancelledByPayment : 0}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">Leads que pagaram após receber</p>
          </CardContent>
        </Card>

        {/* Card 4: Falhas */}
        <Card className="shadow-sm border-neutral-200/80">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Falhas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-rose-600">
              {emailStats ? emailStats.failed : 0}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">Falha no envio</p>
          </CardContent>
        </Card>
      </div>

      {/* Recovery rate footer */}
      {emailStats && (
        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
          <div className="text-sm font-medium text-neutral-700">
            Taxa de Recuperação de Paywall: <strong className="text-brand">
              {(() => {
                const totalCampaigns =
                  emailStats.scheduled +
                  emailStats.sent +
                  emailStats.cancelled +
                  emailStats.failed;
                return totalCampaigns > 0
                  ? ((emailStats.cancelledByPayment / totalCampaigns) * 100).toFixed(1)
                  : "0.0";
              })()}%
            </strong>
          </div>
          <p className="text-xs text-neutral-500 mt-1">
            De cada 100 campanhas monitoradas no funil, {(() => {
              const totalCampaigns =
                emailStats.scheduled +
                emailStats.sent +
                emailStats.cancelled +
                emailStats.failed;
              return totalCampaigns > 0
                ? ((emailStats.cancelledByPayment / totalCampaigns) * 100).toFixed(1)
                : "0.0";
            })()}% foram recuperados (compra realizada antes/durante o disparo).
          </p>
        </div>
      )}

      {/* Test Recovery Emails Card */}
      <Card className="shadow-sm border-neutral-200/80">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <Zap className="h-5 w-5 text-brand" />
            Testar Todos os E-mails
          </CardTitle>
          <CardDescription>
            Envie todos os e-mails do sistema para um e-mail de teste — recovery, pós-compra e transacionais.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TestRecoveryEmailsForm />
        </CardContent>
      </Card>

      {/* Email History Table */}
      <Card className="shadow-sm border-neutral-200/80">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <CardTitle className="text-lg">Histórico de E-mails</CardTitle>
              <CardDescription>Todos os registros de campanha — agendados, enviados, cancelados e com falha.</CardDescription>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-neutral-400" />
                <Input
                  placeholder="Buscar por e-mail ou nome..."
                  value={searchEmailHistory}
                  onChange={(e) => setSearchEmailHistory(e.target.value)}
                  className="pl-9 w-full sm:w-64"
                />
              </div>
              <div className="flex items-center gap-1.5 border rounded-md px-2.5 bg-white border-neutral-200">
                <SlidersHorizontal className="h-3.5 w-3.5 text-neutral-400" />
                <select
                  value={emailHistoryStatusFilter}
                  onChange={(e) => setEmailHistoryStatusFilter(e.target.value as "all" | "SCHEDULED" | "SENT" | "CANCELLED" | "FAILED")}
                  className="text-xs font-medium text-neutral-700 bg-transparent border-none outline-none py-1.5 focus:ring-0"
                >
                  <option value="all">Todos os Status</option>
                  <option value="SCHEDULED">Agendado</option>
                  <option value="SENT">Enviado</option>
                  <option value="CANCELLED">Cancelado</option>
                  <option value="FAILED">Falha</option>
                </select>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-0">
          {loadingEmailHistory && emailHistory.length === 0 ? (
            <div className="flex items-center justify-center p-12">
              <RefreshCw className="h-6 w-6 animate-spin text-brand" />
            </div>
          ) : (
            <>
              {filteredHistory.length === 0 ? (
                <div className="text-center py-12 text-neutral-400 border-t border-neutral-100">
                  <p className="font-semibold text-neutral-500">Nenhum registro encontrado</p>
                  <p className="text-xs text-neutral-400 mt-1">Experimente alterar os filtros de busca.</p>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto border-t border-neutral-100">
                    <table className="w-full text-left border-collapse text-xs text-neutral-600">
                      <thead>
                        <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-semibold">
                          <th className="py-3 px-6 text-center w-28">Status</th>
                          <th className="py-3 px-6">Tipo de Campanha</th>
                          <th className="py-3 px-6">Destinatário</th>
                          <th className="py-3 px-6">Agendado para</th>
                          <th className="py-3 px-6">Enviado em</th>
                          <th className="py-3 px-6">Motivo Cancelamento</th>
                          <th className="py-3 px-6">Resposta</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredHistory.map((item, index) => (
                          <tr
                            key={`${item.id}-${index}`}
                            className="border-b border-neutral-100 hover:bg-neutral-50/50 transition-all align-top"
                          >
                            <td className="py-3.5 px-6 text-center">
                              {getEmailStatusBadge(item.status)}
                              {item.status === "FAILED" && item.errorMessage && (
                                <p className="text-[10px] text-rose-500 font-mono mt-1 break-all max-w-[100px] text-left">{item.errorMessage}</p>
                              )}
                            </td>
                            <td className="py-3.5 px-6">
                              <span className="font-bold text-neutral-900 block">{getCampaignTypeLabel(item.type)}</span>
                              <span className="text-[10px] text-neutral-400 font-mono">{item.type}</span>
                            </td>
                            <td className="py-3.5 px-6">
                              <span className="block font-medium text-neutral-800">{item.email}</span>
                              {item.candidateName && (
                                <span className="block text-[11px] text-neutral-500 mt-0.5">{item.candidateName}</span>
                              )}
                            </td>
                            <td className="py-3.5 px-6 text-neutral-500 whitespace-nowrap">
                              {item.scheduledFor ? formatDate(item.scheduledFor) : "—"}
                            </td>
                            <td className="py-3.5 px-6 text-neutral-500 whitespace-nowrap">
                              {item.sentAt ? formatDate(item.sentAt) : "—"}
                            </td>
                            <td className="py-3.5 px-6 text-neutral-500">
                              {item.status === "CANCELLED" ? getCancelReasonLabel(item.cancelReason) : "—"}
                            </td>
                            <td className="py-3.5 px-6">
                              {getInteractionLabel(item.interactionAnswer)}
                              {!item.interactionAnswer && <span className="text-neutral-400">—</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Load More */}
                  {emailHistoryCursor && (
                    <div className="flex justify-center py-4 border-t border-neutral-100">
                      <Button
                        variant="outline"
                        onClick={() => void loadEmailHistory(emailHistoryCursor, true)}
                        disabled={loadingMoreEmailHistory}
                        className="flex items-center gap-2 text-sm font-medium"
                      >
                        {loadingMoreEmailHistory ? (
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
