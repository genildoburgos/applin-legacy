import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Activity, SlidersHorizontal, Server, Network } from "lucide-react";
import type { UseAdminDashboardReturn } from "../types";

export function VpsTab({ dashboard }: { dashboard: UseAdminDashboardReturn }) {
  const { monitoring, vpcStatus, setVpcStatus } = dashboard;

  return (
    <div className="space-y-6">
      {/* Disk space alert */}
      {monitoring?.vps?.disk && monitoring.vps.disk.percent > 85 && (
        <div className="p-3 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
          <span>
            <strong>Atenção:</strong> O espaço em disco da VPS está crítico ({monitoring.vps.disk.percent}% em uso). Recomenda-se limpar logs antigos ou arquivos temporários.
          </span>
        </div>
      )}

      {/* VPS General Host Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* CPU Card */}
        <Card className="shadow-sm border-neutral-200/80 bg-white">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-center">
              <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">CPU do Host</CardTitle>
              <Activity className="h-4 w-4 text-neutral-400" />
            </div>
          </CardHeader>
          <CardContent>
            {monitoring?.system ? (
              <div className="space-y-1">
                <strong className="text-3xl text-neutral-900 font-bold block">
                  {monitoring.system.cpuUsage}%
                </strong>
                <span className="text-[11px] text-neutral-500 block">
                  {monitoring.system.cpuCores} núcleos · load {monitoring.system.loadAvg[0]?.toFixed(2)}
                </span>
              </div>
            ) : (
              <span className="text-xs text-neutral-400 italic">Carregando...</span>
            )}
          </CardContent>
        </Card>

        {/* RAM Card */}
        <Card className="shadow-sm border-neutral-200/80 bg-white">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-center">
              <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">RAM do Host</CardTitle>
              <SlidersHorizontal className="h-4 w-4 text-neutral-400" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {monitoring?.system ? (
              <>
                <div className="space-y-1">
                  <strong className="text-3xl text-neutral-900 font-bold block">
                    {monitoring.system.memoryUsedPercent}%
                  </strong>
                  <span className="text-[11px] text-neutral-500 block">
                    {(monitoring.system.memoryUsed / 1024 / 1024).toFixed(0)} MB usados de {(monitoring.system.memoryTotal / 1024 / 1024).toFixed(0)} MB
                  </span>
                </div>
                <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-neutral-600 rounded-full transition-all duration-300"
                    style={{ width: `${monitoring.system.memoryUsedPercent}%` }}
                  />
                </div>
              </>
            ) : (
              <span className="text-xs text-neutral-400 italic">Carregando...</span>
            )}
          </CardContent>
        </Card>

        {/* Disk Card */}
        <Card className="shadow-sm border-neutral-200/80 bg-white">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-center">
              <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Armazenamento</CardTitle>
              <Server className="h-4 w-4 text-neutral-400" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {monitoring?.vps?.disk ? (
              <>
                <div className="space-y-1">
                  <strong className="text-3xl text-neutral-900 font-bold block">
                    {monitoring.vps.disk.percent}%
                  </strong>
                  <span className="text-[11px] text-neutral-500 block">
                    {monitoring.vps.disk.usedGb} GB usados de {monitoring.vps.disk.totalGb} GB
                  </span>
                </div>
                <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      monitoring.vps.disk.percent > 85 ? "bg-rose-500" : "bg-neutral-600"
                    }`}
                    style={{ width: `${monitoring.vps.disk.percent}%` }}
                  />
                </div>
              </>
            ) : (
              <span className="text-xs text-neutral-400 italic">Indisponível</span>
            )}
          </CardContent>
        </Card>

        {/* Uptime / SO Card */}
        <Card className="shadow-sm border-neutral-200/80 bg-white">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-center">
              <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Uptime & SO</CardTitle>
              <Network className="h-4 w-4 text-neutral-400" />
            </div>
          </CardHeader>
          <CardContent>
            {monitoring?.system ? (
              <div className="space-y-1.5">
                <strong className="text-2xl text-neutral-900 font-bold block mt-0.5">
                  {Math.floor(monitoring.system.uptime / 3600)}h {Math.floor((monitoring.system.uptime % 3600) / 60)}min
                </strong>
                <span className="text-[10px] text-neutral-500 block uppercase font-bold tracking-wider leading-none">
                  {monitoring.system.platform} ({monitoring.system.arch}) · Node {monitoring.system.nodeVersion}
                </span>
                {monitoring.system.hostname && (
                  <span className="text-[9px] text-neutral-500 bg-neutral-50 border border-neutral-200 px-1.5 py-0.5 rounded font-mono font-bold inline-block mt-1.5 uppercase leading-none">
                    Host: {monitoring.system.hostname}
                  </span>
                )}
              </div>
            ) : (
              <span className="text-xs text-neutral-400 italic">Carregando...</span>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Infrastructure VPC Control */}
      <Card className="shadow-sm border-neutral-200/80">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <Network className="h-5 w-5 text-neutral-500" />
            <CardTitle className="text-lg">Infraestrutura / VPC</CardTitle>
          </div>
          <CardDescription>Controle operacional de subredes, Gotenberg e servidores de arquivos.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-neutral-600">
          <div className="rounded-xl border border-neutral-200/60 p-5 bg-neutral-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-neutral-900">Estado de Conectividade Interna</span>
                <Badge className={vpcStatus === "ACTIVE" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}>
                  {vpcStatus === "ACTIVE" ? "Normal" : "Manutenção"}
                </Badge>
              </div>
              <p className="text-xs text-neutral-500">
                O pipeline de renderização Gotenberg e os buckets de armazenamento privado S3 estão conectados.
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant={vpcStatus === "ACTIVE" ? "secondary" : "default"}
                size="sm"
                onClick={() => setVpcStatus(vpcStatus === "ACTIVE" ? "MAINTENANCE" : "ACTIVE")}
              >
                Simular {vpcStatus === "ACTIVE" ? "Manutenção" : "Ativação"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Containers status table */}
      <Card className="shadow-sm border-neutral-200/80">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <Network className="h-5 w-5 text-neutral-500" />
            <CardTitle className="text-lg">Containers Docker</CardTitle>
          </div>
          <CardDescription>Status e estatísticas de uso em tempo real de cada serviço rodando na VPS.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {monitoring?.vps?.containers && monitoring.vps.containers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/50 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                    <th className="py-3 px-6">Container</th>
                    <th className="py-3 px-6">Status</th>
                    <th className="py-3 px-6 text-center">Uso de CPU</th>
                    <th className="py-3 px-6">Uso de RAM (Docker Limit)</th>
                    <th className="py-3 px-6 text-center">Restarts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-medium text-neutral-700">
                  {monitoring.vps.containers.map((container) => {
                    const isRunning = container.state === "running";
                    const limitMb = (container.memoryLimitBytes / 1024 / 1024).toFixed(0);
                    const usageMb = (container.memoryUsageBytes / 1024 / 1024).toFixed(0);
                    
                    return (
                      <tr key={container.name} className="hover:bg-neutral-50/40 transition-colors">
                        <td className="py-4 px-6 font-mono text-xs text-neutral-900 font-bold">
                          {container.name}
                        </td>
                        <td className="py-4 px-6">
                          <Badge
                            className={
                              isRunning
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                            }
                          >
                            {container.status}
                          </Badge>
                        </td>
                        <td className="py-4 px-6 text-center font-mono text-neutral-800">
                          {isRunning ? `${container.cpuPercent}%` : "0%"}
                        </td>
                        <td className="py-4 px-6 space-y-1.5 min-w-[200px]">
                          {isRunning && container.memoryLimitBytes > 0 ? (
                            <>
                              <div className="flex justify-between text-[11px] font-mono text-neutral-500">
                                <span>{usageMb} MB / {limitMb} MB</span>
                                <span>{container.memoryPercent}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    container.memoryPercent > 80 ? "bg-rose-500" : "bg-neutral-500"
                                  }`}
                                  style={{ width: `${container.memoryPercent}%` }}
                                />
                              </div>
                            </>
                          ) : (
                            <span className="text-neutral-400 text-xs italic">N/A</span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-center">
                          {container.restarts > 0 ? (
                            <Badge className="bg-amber-50 text-amber-700 border-amber-300 animate-pulse font-mono">
                              {container.restarts}x
                            </Badge>
                          ) : (
                            <span className="font-mono text-neutral-400">0</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-neutral-400 italic">
              Nenhum container Docker com prefixo &quot;applin&quot; encontrado ou permissão insuficiente no Socket.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
