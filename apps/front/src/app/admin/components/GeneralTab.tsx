import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Server, BarChart2, Zap, Mail, AlertTriangle, Brain, Timer } from "lucide-react";
import type { UseAdminDashboardReturn } from "../types";

export function GeneralTab({ dashboard }: { dashboard: UseAdminDashboardReturn }) {
  const { monitoring, loading, filteredTopEndpoints } = dashboard;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Metrics card */}
      <Card className="shadow-sm border-neutral-200/80">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Server className="h-5 w-5 text-neutral-500" />
              <CardTitle className="text-lg">Métricas e Analytics</CardTitle>
            </div>
            {monitoring?.system?.hostname && (
              <span className="text-[10px] bg-neutral-50 border border-neutral-200 text-neutral-500 px-1.5 py-0.5 rounded font-mono font-bold uppercase shrink-0">
                VPS: {monitoring.system.hostname}
              </span>
            )}
          </div>
          <CardDescription>Status atual e carga de recursos do servidor API.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5 text-sm text-neutral-600">
          {monitoring ? (
            <>
              {/* Row 1: CPU, RAM, Uptime, Latência */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                  <span className="text-xs text-neutral-400 font-semibold block uppercase">Carga de CPU</span>
                  <strong className="text-2xl text-neutral-900 mt-1 block">{monitoring.system.cpuUsage}%</strong>
                  <span className="text-[11px] text-neutral-500 mt-1 block">{monitoring.system.cpuCores} núcleos · load {monitoring.system.loadAvg[0]?.toFixed(2)}</span>
                </div>
                <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                  <span className="text-xs text-neutral-400 font-semibold block uppercase">Uso de RAM</span>
                  <strong className="text-2xl text-neutral-900 mt-1 block">{monitoring.system.memoryUsedPercent}%</strong>
                  <span className="text-[11px] text-neutral-500 mt-1 block">{(monitoring.system.memoryUsed / 1024 / 1024).toFixed(0)} MB usados</span>
                </div>
                <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                  <span className="text-xs text-neutral-400 font-semibold block uppercase">Uptime</span>
                  <strong className="text-2xl text-neutral-900 mt-1 block">
                    {Math.floor(monitoring.system.uptime / 3600)}h {Math.floor((monitoring.system.uptime % 3600) / 60)}min
                  </strong>
                  <span className="text-[11px] text-neutral-500 mt-1 block">desde a inicialização</span>
                </div>
                <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                  <span className="text-xs text-neutral-400 font-semibold block uppercase">Heap Node.js</span>
                  <strong className="text-2xl text-neutral-900 mt-1 block">
                    {(monitoring.system.processMemory.heapUsed / 1024 / 1024).toFixed(0)} MB
                  </strong>
                  <span className="text-[11px] text-neutral-500 mt-1 block">
                    de {(monitoring.system.processMemory.heapTotal / 1024 / 1024).toFixed(0)} MB alocados ({monitoring.system.processMemory.heapUsedPercent}%)
                  </span>
                </div>
              </div>

              {/* Row 2: Requisições + Status Codes */}
              <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-neutral-400 font-semibold uppercase flex items-center gap-1.5">
                    <BarChart2 className="h-3.5 w-3.5" /> Requisições HTTP
                  </span>
                  <span className="text-xs text-neutral-500 font-mono">
                    {monitoring.requests.totalRequests} req · avg: {monitoring.requests.avgResponseTime}ms · P95: {monitoring.requests.p95ResponseTime ?? 0}ms · P99: {monitoring.requests.p99ResponseTime ?? 0}ms
                  </span>
                </div>
                {/* Status Codes Bar */}
                {(() => {
                  const codes = monitoring.requests.statusCodes;
                  const total = Object.values(codes).reduce((a, b) => a + b, 0);
                  if (total === 0) return <p className="text-xs text-neutral-400">Nenhuma requisição registrada ainda.</p>;
                  const s2xx = Object.entries(codes).filter(([k]) => k.startsWith("2")).reduce((a, [, v]) => a + v, 0);
                  const s4xx = Object.entries(codes).filter(([k]) => k.startsWith("4")).reduce((a, [, v]) => a + v, 0);
                  const s5xx = Object.entries(codes).filter(([k]) => k.startsWith("5")).reduce((a, [, v]) => a + v, 0);
                  return (
                    <div className="space-y-2">
                      <div className="flex h-2.5 w-full overflow-hidden rounded-full gap-0.5">
                        {s2xx > 0 && <div className="bg-emerald-400 rounded-full" style={{ width: `${(s2xx / total) * 100}%` }} title={`2xx: ${s2xx}`} />}
                        {s4xx > 0 && <div className="bg-amber-400 rounded-full" style={{ width: `${(s4xx / total) * 100}%` }} title={`4xx: ${s4xx}`} />}
                        {s5xx > 0 && <div className="bg-rose-500 rounded-full" style={{ width: `${(s5xx / total) * 100}%` }} title={`5xx: ${s5xx}`} />}
                      </div>
                      <div className="flex gap-4 text-[11px]">
                        <span className="flex items-center gap-1 text-emerald-700"><span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />2xx {s2xx}</span>
                        <span className="flex items-center gap-1 text-amber-700"><span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />4xx {s4xx}</span>
                        <span className="flex items-center gap-1 text-rose-700"><span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />5xx {s5xx}</span>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Row 3: RPM Sparkline */}
              {monitoring.requests.requestsPerMinute.length > 1 && (
                <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                  <span className="text-xs text-neutral-400 font-semibold block uppercase mb-3 flex items-center gap-1.5">
                    <Zap className="h-3.5 w-3.5" /> Requisições / Minuto (últimos {monitoring.requests.requestsPerMinute.length} min)
                  </span>
                  {(() => {
                    const rpm = monitoring.requests.requestsPerMinute;
                    const maxVal = Math.max(...rpm, 1);
                    const W = 360, H = 40, pts = rpm.length;
                    const xs = rpm.map((_, i) => (i / (pts - 1)) * W);
                    const ys = rpm.map(v => H - (v / maxVal) * (H - 4));
                    const d = xs.map((x, i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(" ");
                    const fill = `${d} L${W},${H} L0,${H} Z`;
                    return (
                      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 40 }}>
                        <defs>
                          <linearGradient id="rpmGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#64748b" stopOpacity="0.3" />
                            <stop offset="100%" stopColor="#64748b" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path d={fill} fill="url(#rpmGrad)" />
                        <path d={d} fill="none" stroke="#64748b" strokeWidth="1.5" strokeLinejoin="round" />
                      </svg>
                    );
                  })()}
                </div>
              )}

              {/* Row 4: Top Endpoints */}
              {filteredTopEndpoints.length > 0 && (
                <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                  <span className="text-xs text-neutral-400 font-semibold block uppercase mb-3">Top Rotas</span>
                  <div className="space-y-1.5">
                    {filteredTopEndpoints.slice(0, 5).map((ep) => (
                      <div key={ep.path} className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-neutral-700 truncate flex-1" title={ep.path}>{ep.path}</span>
                        <span className="text-[11px] text-neutral-500 font-semibold shrink-0">{ep.count}x</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <p className="text-center py-6 text-neutral-400">{loading ? "Carregando métricas..." : "Métricas indisponíveis."}</p>
          )}
        </CardContent>
      </Card>

      {/* Email Metrics Card */}
      <Card className="shadow-sm border-neutral-200/80">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-neutral-500" />
            <CardTitle className="text-lg">E-mails Transacionais</CardTitle>
          </div>
          <CardDescription>Contadores de envio em memória do fluxo Micro SaaS (reiniciam com o servidor).</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-neutral-600">
          {monitoring?.emails ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                  <span className="text-xs text-neutral-400 font-semibold block uppercase">Pedidos Criados</span>
                  <strong className="text-2xl text-neutral-900 mt-1 block">
                    {monitoring.emails.sent["order_created"] ?? 0}
                  </strong>
                  <span className="text-[11px] mt-1 block">
                    {monitoring.emails.failed["order_created"] ? (
                      <span className="text-rose-600 font-medium">{monitoring.emails.failed["order_created"]} falha(s)</span>
                    ) : (
                      <span className="text-emerald-600">sem falhas</span>
                    )}
                  </span>
                </div>
                <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                  <span className="text-xs text-neutral-400 font-semibold block uppercase">Entregas Micro SaaS</span>
                  <strong className="text-2xl text-neutral-900 mt-1 block">
                    {monitoring.emails.sent["micro_saas_delivery"] ?? 0}
                  </strong>
                  <span className="text-[11px] mt-1 block">
                    {monitoring.emails.failed["micro_saas_delivery"] ? (
                      <span className="text-rose-600 font-medium">{monitoring.emails.failed["micro_saas_delivery"]} falha(s)</span>
                    ) : (
                      <span className="text-emerald-600">sem falhas</span>
                    )}
                  </span>
                </div>
              </div>
              {monitoring.emails.totalFailed > 0 && (
                <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2">
                  <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0" />
                  <span className="text-xs text-rose-700 font-medium">
                    {monitoring.emails.totalFailed} falha(s) de e-mail detectada(s) desde o último restart.
                  </span>
                </div>
              )}
              <p className="text-[11px] text-neutral-400 text-center pt-1">
                Total enviados: <strong className="text-neutral-600">{monitoring.emails.totalSent}</strong> · Total falhas: <strong className="text-rose-600">{monitoring.emails.totalFailed}</strong>
              </p>
            </>
          ) : (
            <p className="text-center py-6 text-neutral-400">{loading ? "Carregando..." : "Dados de e-mail indisponíveis."}</p>
          )}
        </CardContent>
      </Card>

      {/* Currículos Otimizados Card */}
      <Card className="shadow-sm border-neutral-200/80">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-neutral-500" />
            <CardTitle className="text-lg">Currículos Otimizados</CardTitle>
          </div>
          <CardDescription>Métricas de geração de currículos por IA (reiniciam com o servidor).</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-neutral-600">
          {monitoring?.resumes ? (
            <>
              <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4 text-center">
                <span className="text-xs text-neutral-400 font-semibold block uppercase">Total de Currículos Otimizados</span>
                <strong className="text-3xl text-neutral-900 mt-1 block">
                  {monitoring.resumes.totalGenerated ?? 0}
                </strong>
                {(monitoring.resumes.totalFailed ?? 0) > 0 && (
                  <span className="text-[11px] text-rose-600 font-medium mt-1 block">
                    {monitoring.resumes.totalFailed} falha(s) de geração
                  </span>
                )}
              </div>

              {/* Languages breakdown */}
              <div className="space-y-2">
                <span className="text-xs text-neutral-400 font-semibold uppercase block">Distribuição por Idioma</span>
                <div className="space-y-1.5">
                  {["pt", "en", "es"].map(lang => {
                    const count = monitoring.resumes.byLanguage[lang] ?? 0;
                    const total = monitoring.resumes.totalGenerated || 1;
                    const percent = ((count / total) * 100).toFixed(0);
                    return (
                      <div key={lang} className="flex items-center justify-between gap-4">
                        <span className="font-semibold text-xs text-neutral-700 uppercase w-6">{lang}</span>
                        <div className="flex-1 h-2 bg-neutral-100 rounded-full overflow-hidden">
                          <div className="h-full bg-neutral-600 rounded-full" style={{ width: `${percent}%` }} />
                        </div>
                        <span className="text-xs font-mono text-neutral-500 w-12 text-right">{count} ({percent}%)</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Templates breakdown */}
              <div className="space-y-2 pt-1">
                <span className="text-xs text-neutral-400 font-semibold uppercase block">Templates Mais Utilizados</span>
                <div className="space-y-1.5">
                  {Object.keys(monitoring.resumes.byTemplate).length === 0 ? (
                    <p className="text-xs text-neutral-400 italic">Nenhum template registrado.</p>
                  ) : (
                    Object.entries(monitoring.resumes.byTemplate)
                      .sort((a, b) => b[1] - a[1])
                      .slice(0, 3)
                      .map(([temp, count]) => {
                        const total = monitoring.resumes.totalGenerated || 1;
                        const percent = ((count / total) * 100).toFixed(0);
                        return (
                          <div key={temp} className="flex items-center justify-between gap-4">
                            <span className="text-xs text-neutral-700 capitalize truncate flex-1">{temp}</span>
                            <div className="w-24 h-2 bg-neutral-100 rounded-full overflow-hidden">
                              <div className="h-full bg-neutral-500 rounded-full" style={{ width: `${percent}%` }} />
                            </div>
                            <span className="text-xs font-mono text-neutral-500 w-12 text-right">{count}x</span>
                          </div>
                        );
                      })
                  )}
                </div>
              </div>
            </>
          ) : (
            <p className="text-center py-6 text-neutral-400">{loading ? "Carregando..." : "Métricas de currículos indisponíveis."}</p>
          )}
        </CardContent>
      </Card>

      {/* IA (Gemini) Performance Card */}
      <Card className="shadow-sm border-neutral-200/80">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-neutral-500" />
            <CardTitle className="text-lg">Desempenho da IA (Gemini)</CardTitle>
          </div>
          <CardDescription>Latência e saúde das chamadas de inteligência artificial (persistidos no DynamoDB).</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-neutral-600">
          {monitoring?.ai ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                  <span className="text-xs text-neutral-400 font-semibold block uppercase">Requisições OK</span>
                  <strong className="text-2xl text-neutral-900 mt-1 block">
                    {monitoring.ai.successCount ?? 0}
                  </strong>
                  <span className="text-[11px] text-emerald-600 font-medium mt-1 block">
                    com sucesso
                  </span>
                </div>
                <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                  <span className="text-xs text-neutral-400 font-semibold block uppercase">Falhas / Cooldowns</span>
                  <strong className="text-2xl text-neutral-900 mt-1 block">
                    {monitoring.ai.errorsCount ?? 0}
                  </strong>
                  {monitoring.ai.errorsCount > 0 ? (
                    <span className="text-[11px] text-rose-600 font-medium mt-1 block">
                      erros de quota ou API
                    </span>
                  ) : (
                    <span className="text-[11px] text-emerald-600 font-medium mt-1 block">
                      sem erros
                    </span>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4 flex items-center justify-between">
                <div>
                  <span className="text-xs text-neutral-400 font-semibold block uppercase">Tempo Médio da IA</span>
                  <strong className="text-2xl text-neutral-900 mt-1 block">
                    {monitoring.ai.avgDurationMs > 0 ? `${(monitoring.ai.avgDurationMs / 1000).toFixed(2)}s` : "0s"}
                  </strong>
                </div>
                <div className="text-right">
                  <Timer className="h-6 w-6 text-neutral-400 ml-auto" />
                  <span className="text-[10px] text-neutral-500 block mt-1">médio por currículo</span>
                </div>
              </div>
            </>
          ) : (
            <p className="text-center py-6 text-neutral-400">{loading ? "Carregando..." : "Dados de IA indisponíveis."}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
