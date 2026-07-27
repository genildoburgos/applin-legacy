import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, RefreshCw, Trash2 } from "lucide-react";
import type { UseAdminDashboardReturn } from "../types";

export function LeadsTab({ dashboard }: { dashboard: UseAdminDashboardReturn }) {
  const { leads, loadingLeads, formatDate, handleDeleteLead } = dashboard;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500">
      <Card className="shadow-sm border-neutral-200/80">
        <CardHeader className="pb-4 border-b border-neutral-100">
          <CardTitle className="text-lg">Leads de Isca Digital (Top-Funnel)</CardTitle>
          <CardDescription>
            E-mails capturados através dos formulários de template gratuito.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loadingLeads ? (
            <div className="flex items-center justify-center p-12">
              <RefreshCw className="h-6 w-6 animate-spin text-brand" />
            </div>
          ) : leads.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <div className="h-12 w-12 rounded-full bg-neutral-100 flex items-center justify-center mb-4">
                <Users className="h-6 w-6 text-neutral-400" />
              </div>
              <h3 className="text-sm font-semibold text-neutral-900">Nenhum lead capturado</h3>
              <p className="text-sm text-neutral-500 max-w-sm mt-1">
                Os e-mails capturados aparecerão aqui.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-neutral-500 bg-neutral-50/80 uppercase border-b border-neutral-100">
                  <tr>
                    <th className="px-6 py-4 font-semibold">E-mail</th>
                    <th className="px-6 py-4 font-semibold">WhatsApp</th>
                    <th className="px-6 py-4 font-semibold">Origem</th>
                    <th className="px-6 py-4 font-semibold text-right">Data de Captura</th>
                    <th className="px-6 py-4 font-semibold text-center w-20">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {leads.map((lead, i) => (
                    <tr key={i} className="hover:bg-neutral-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-neutral-900 font-mono">
                        {lead.email}
                      </td>
                      <td className="px-6 py-4 font-medium text-neutral-600 font-mono">
                        {lead.phone || "-"}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="outline" className="text-neutral-600 font-mono text-[10px]">
                          {lead.source || "template-gratis"}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right text-neutral-500 whitespace-nowrap">
                        {formatDate(lead.createdAt)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => {
                            if (window.confirm("Deseja realmente excluir este lead de e-mail?")) {
                              void handleDeleteLead(lead.email);
                            }
                          }}
                          className="h-8 w-8 p-0 text-neutral-400 hover:text-rose-600 hover:bg-rose-50"
                          title="Excluir Lead"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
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
