import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Timer, Zap, List } from "lucide-react";
import type { UseAdminDashboardReturn } from "../types";

export function RequestsTab({ dashboard }: { dashboard: UseAdminDashboardReturn }) {
  const { monitoring } = dashboard;

  return (
    <div className="space-y-6">
      {/* Row 1: Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="shadow-sm border-neutral-200/80 bg-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Total de Requisições</CardTitle>
          </CardHeader>
          <CardContent>
            {monitoring?.requests ? (
              <div className="space-y-1">
                <strong className="text-3xl text-neutral-900 font-bold block">
                  {monitoring.requests.totalRequests}
                </strong>
                <span className="text-xs text-neutral-500 block">requisições desde o boot</span>
              </div>
            ) : (
              <span className="text-xs text-neutral-400 italic">Carregando...</span>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm border-neutral-200/80 bg-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Latência Média</CardTitle>
          </CardHeader>
          <CardContent>
            {monitoring?.requests ? (
              <div className="space-y-1">
                <strong className="text-3xl text-neutral-900 font-bold block">
                  {monitoring.requests.avgResponseTime}ms
                </strong>
                <span className="text-xs text-neutral-500 block">tempo de resposta médio</span>
              </div>
            ) : (
              <span className="text-xs text-neutral-400 italic">Carregando...</span>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm border-neutral-200/80 bg-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">95º Percentil (P95)</CardTitle>
          </CardHeader>
          <CardContent>
            {monitoring?.requests ? (
              <div className="space-y-1">
                <strong className="text-3xl text-neutral-900 font-bold block">
                  {monitoring.requests.p95ResponseTime}ms
                </strong>
                <span className="text-xs text-neutral-500 block">95% das reqs são mais rápidas</span>
              </div>
            ) : (
              <span className="text-xs text-neutral-400 italic">Carregando...</span>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm border-neutral-200/80 bg-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">99º Percentil (P99)</CardTitle>
          </CardHeader>
          <CardContent>
            {monitoring?.requests ? (
              <div className="space-y-1">
                <strong className="text-3xl text-neutral-900 font-bold block">
                  {monitoring.requests.p99ResponseTime}ms
                </strong>
                <span className="text-xs text-neutral-500 block">pico máximo / pior caso (1%)</span>
              </div>
            ) : (
              <span className="text-xs text-neutral-400 italic">Carregando...</span>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Status & Latency Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="shadow-sm border-neutral-200/80 bg-white">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-neutral-500" />
              <CardTitle className="text-lg">Distribuição de Status HTTP</CardTitle>
            </div>
            <CardDescription>Percentuais de sucesso e erros retornados pela API.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {monitoring?.requests ? (
              (() => {
                const codes = monitoring.requests.statusCodes;
                const total = Object.values(codes).reduce((a, b) => a + b, 0);
                const s2xx = Object.entries(codes).filter(([k]) => k.startsWith("2")).reduce((a, [, v]) => a + v, 0);
                const s4xx = Object.entries(codes).filter(([k]) => k.startsWith("4")).reduce((a, [, v]) => a + v, 0);
                const s5xx = Object.entries(codes).filter(([k]) => k.startsWith("5")).reduce((a, [, v]) => a + v, 0);

                const p2xx = total > 0 ? ((s2xx / total) * 100).toFixed(1) : "0.0";
                const p4xx = total > 0 ? ((s4xx / total) * 100).toFixed(1) : "0.0";
                const p5xx = total > 0 ? ((s5xx / total) * 100).toFixed(1) : "0.0";

                return (
                  <div className="space-y-4">
                    <div className="flex h-3 w-full overflow-hidden rounded-full gap-0.5 bg-neutral-100">
                      {s2xx > 0 && <div className="bg-emerald-500 rounded-full" style={{ width: `${(s2xx / total) * 100}%` }} />}
                      {s4xx > 0 && <div className="bg-amber-500 rounded-full" style={{ width: `${(s4xx / total) * 100}%` }} />}
                      {s5xx > 0 && <div className="bg-rose-500 rounded-full" style={{ width: `${(s5xx / total) * 100}%` }} />}
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 font-medium text-neutral-600">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                          Sucesso (2xx)
                        </span>
                        <span className="font-mono font-bold text-neutral-800">{s2xx} ({p2xx}%)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 font-medium text-neutral-600">
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                          Erros de Cliente / Quota (4xx)
                        </span>
                        <span className="font-mono font-bold text-neutral-800">{s4xx} ({p4xx}%)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 font-medium text-neutral-600">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                          Erros Internos do Servidor (5xx)
                        </span>
                        <span className="font-mono font-bold text-neutral-800">{s5xx} ({p5xx}%)</span>
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="text-center py-4 text-neutral-400 italic">Sem dados.</div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm border-neutral-200/80 bg-white">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <Timer className="h-5 w-5 text-neutral-500" />
              <CardTitle className="text-lg">Análise de Performance</CardTitle>
            </div>
            <CardDescription>O que as métricas de latência dizem sobre a saúde do sistema.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-neutral-600 space-y-3 leading-relaxed">
            <p>
              • <strong>Latência Média:</strong> Representa o tempo típico que uma requisição simples (cadastro, login, listagem) leva para responder. Idealmente abaixo de 500ms.
            </p>
            <p>
              • <strong>95º Percentil (P95):</strong> O tempo máximo que 95% dos usuários esperam. Se estiver alto, indica que algumas rotas comuns estão pesadas.
            </p>
            <p>
              • <strong>99º Percentil (P99):</strong> O pior caso absoluto. Geralmente correlacionado a rotas que exigem processamento pesado como a **geração de PDF pelo Gotenberg** ou **chamadas assíncronas do Gemini**, o que é normal ser mais demorado.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Traffic Chart (RPM) */}
      {monitoring?.requests && monitoring.requests.requestsPerMinute.length > 1 && (
        <Card className="shadow-sm border-neutral-200/80 bg-white">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-neutral-500" />
              <CardTitle className="text-lg">Gráfico de Requisições por Minuto (Última 1 hora)</CardTitle>
            </div>
            <CardDescription>Histórico de carga e requisições/minuto registradas em memória.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-neutral-100 bg-neutral-50/50 p-4">
              {(() => {
                const rpm = monitoring.requests.requestsPerMinute;
                const maxVal = Math.max(...rpm, 1);
                const W = 800, H = 100, pts = rpm.length;
                const xs = rpm.map((_, i) => (i / (pts - 1)) * W);
                const ys = rpm.map(v => H - (v / maxVal) * (H - 10));
                const d = xs.map((x, i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(" ");
                const fill = `${d} L${W},${H} L0,${H} Z`;
                return (
                  <div className="space-y-2">
                    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 100 }}>
                      <defs>
                        <linearGradient id="rpmGradLarge" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path d={fill} fill="url(#rpmGradLarge)" />
                      <path d={d} fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinejoin="round" />
                      {/* Grid lines */}
                      <line x1="0" y1={H} x2={W} y2={H} stroke="#e5e5e5" strokeWidth="1" />
                      <line x1="0" y1={H / 2} x2={W} y2={H / 2} stroke="#f3f3f3" strokeWidth="1" strokeDasharray="4" />
                      <line x1="0" y1="10" x2={W} y2="10" stroke="#f3f3f3" strokeWidth="1" strokeDasharray="4" />
                    </svg>
                    <div className="flex justify-between text-xs text-neutral-400 font-mono">
                      <span>{pts} minutos atrás</span>
                      <span>Pico: {maxVal} req/min</span>
                      <span>Agora</span>
                    </div>
                  </div>
                );
              })()}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Row 4: Top Endpoints Table */}
      <Card className="shadow-sm border-neutral-200/80 bg-white">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <List className="h-5 w-5 text-neutral-500" />
            <CardTitle className="text-lg">Rotas Mais Acessadas (Top Endpoints)</CardTitle>
          </div>
          <CardDescription>Rank completo de endpoints mais requisitados desde a inicialização da API.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {dashboard.filteredTopEndpoints && dashboard.filteredTopEndpoints.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/50 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                    <th className="py-3 px-6">Posição</th>
                    <th className="py-3 px-6">Rota / Endpoint</th>
                    <th className="py-3 px-6 text-center">Requisições</th>
                    <th className="py-3 px-6">Distribuição de Carga</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-medium text-neutral-700">
                  {dashboard.filteredTopEndpoints.map((ep, idx) => {
                    const total = monitoring?.requests?.totalRequests || 1;
                    const percent = ((ep.count / total) * 100).toFixed(1);

                    return (
                      <tr key={ep.path} className="hover:bg-neutral-50/40 transition-colors">
                        <td className="py-4 px-6 text-neutral-400 font-mono text-xs text-center w-16">
                          #{idx + 1}
                        </td>
                        <td className="py-4 px-6 font-mono text-xs text-neutral-900 truncate max-w-md" title={ep.path}>
                          {ep.path}
                        </td>
                        <td className="py-4 px-6 text-center font-mono text-neutral-800 w-32">
                          {ep.count}x
                        </td>
                        <td className="py-4 px-6 min-w-[200px]">
                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-2 bg-neutral-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-brand rounded-full transition-all duration-300"
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                            <span className="text-xs text-neutral-500 font-mono w-12 text-right">{percent}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-neutral-400 italic">
              Nenhuma rota registrada ainda.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Row 5: Recent Requests */}
      <Card className="shadow-sm border-neutral-200/80 bg-white">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-neutral-500" />
            <CardTitle className="text-lg">Histórico de Rotas Acessadas</CardTitle>
          </div>
          <CardDescription>Últimas 100 requisições processadas pela API.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {dashboard.filteredRecentRequests && dashboard.filteredRecentRequests.length > 0 ? (
            <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="sticky top-0 bg-neutral-50 border-b border-neutral-100 shadow-sm z-10 font-semibold text-neutral-500">
                  <tr className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                    <th className="py-3 px-6">Horário</th>
                    <th className="py-3 px-6">Rota</th>
                    <th className="py-3 px-6 text-center">Status</th>
                    <th className="py-3 px-6 text-right">Duração</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-medium text-neutral-700">
                  {dashboard.filteredRecentRequests.map((req, idx) => (
                    <tr key={`${req.timestamp}-${idx}`} className="hover:bg-neutral-50/40 transition-colors">
                      <td className="py-3 px-6 text-neutral-500 text-xs w-32 whitespace-nowrap">
                        {new Date(req.timestamp).toLocaleTimeString("pt-BR", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                      </td>
                      <td className="py-3 px-6 font-mono text-xs text-neutral-900 truncate max-w-md" title={req.path}>
                        {req.path}
                      </td>
                      <td className="py-3 px-6 text-center">
                        <Badge className={`text-[10px] uppercase font-bold border ${
                          req.statusCode >= 500 ? "bg-rose-50 text-rose-700 border-rose-200" :
                          req.statusCode >= 400 ? "bg-amber-50 text-amber-700 border-amber-200" :
                          "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}>
                          {req.statusCode}
                        </Badge>
                      </td>
                      <td className="py-3 px-6 text-right font-mono text-xs w-24">
                        {req.durationMs}ms
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-neutral-400 italic">
              Nenhuma requisição recente registrada.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
