import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, SlidersHorizontal, List } from "lucide-react";
import type { UseAdminDashboardReturn } from "../types";

export function LogsTab({ dashboard }: { dashboard: UseAdminDashboardReturn }) {
  const {
    filteredLogs,
    searchLog,
    setSearchLog,
    logLevelFilter,
    setLogLevelFilter,
    formatDate
  } = dashboard;

  const getLogLevelBadge = (level: "info" | "warn" | "error") => {
    switch (level) {
      case "info":
        return <Badge className="bg-sky-100 text-sky-800 border-sky-300">INFO</Badge>;
      case "warn":
        return <Badge className="bg-amber-100 text-amber-800 border-amber-300">WARN</Badge>;
      case "error":
        return <Badge className="bg-rose-100 text-rose-800 border-rose-300">ERROR</Badge>;
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500">
      <Card className="shadow-sm border-neutral-200/80">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <CardTitle className="text-lg">Eventos Recentes do Sistema</CardTitle>
              <CardDescription>Auditoria operacional e registro de chamadas do backend.</CardDescription>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-neutral-400" />
                <Input
                  placeholder="Buscar logs por mensagem..."
                  value={searchLog}
                  onChange={(e) => setSearchLog(e.target.value)}
                  className="pl-9 w-full sm:w-64"
                />
              </div>
              <div className="flex items-center gap-1.5 border rounded-md px-2.5 bg-white border-neutral-200">
                <SlidersHorizontal className="h-3.5 w-3.5 text-neutral-400" />
                <select
                  value={logLevelFilter}
                  onChange={(e) => setLogLevelFilter(e.target.value as "all" | "info" | "warn" | "error")}
                  className="text-xs font-medium text-neutral-700 bg-transparent border-none outline-none py-1.5 focus:ring-0"
                >
                  <option value="all">Todos os Níveis</option>
                  <option value="info">INFO</option>
                  <option value="warn">WARN</option>
                  <option value="error">ERROR</option>
                </select>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-0">
          {filteredLogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center text-neutral-400">
              <div className="h-12 w-12 rounded-full bg-neutral-100 flex items-center justify-center mb-4">
                <List className="h-6 w-6 text-neutral-400" />
              </div>
              <h3 className="text-sm font-semibold text-neutral-900">Nenhum log correspondente</h3>
              <p className="text-sm text-neutral-500 max-w-sm mt-1">
                Altere seus parâmetros de busca ou filtre por outro nível.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto border-t border-neutral-100">
              <table className="w-full text-left border-collapse text-xs text-neutral-600">
                <thead>
                  <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-semibold uppercase">
                    <th className="py-3 px-6 text-center w-24">Nível</th>
                    <th className="py-3 px-6">Timestamp</th>
                    <th className="py-3 px-6">Evento</th>
                    <th className="py-3 px-6">Mensagem</th>
                    <th className="py-3 px-6">User ID</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log, index) => (
                    <tr
                      key={`${log.timestamp}-${index}`}
                      className="border-b border-neutral-100 hover:bg-neutral-50/50 transition-colors align-top font-mono"
                    >
                      <td className="py-3 px-6 text-center">
                        {getLogLevelBadge(log.level)}
                      </td>
                      <td className="py-3 px-6 text-neutral-500 whitespace-nowrap">
                        {formatDate(log.timestamp)}
                      </td>
                      <td className="py-3 px-6 font-bold text-neutral-900">
                        {log.event}
                      </td>
                      <td className="py-3 px-6 text-neutral-700 whitespace-pre-wrap max-w-md break-words">
                        {log.message}
                      </td>
                      <td className="py-3 px-6 text-neutral-500 truncate max-w-[120px]" title={log.userId}>
                        {log.userId || "—"}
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
