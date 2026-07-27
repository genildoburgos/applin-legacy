import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  BarChart2, SlidersHorizontal, Zap, Network, Timer, ShieldCheck, Activity 
} from "lucide-react";
import type { UseAdminDashboardReturn } from "../types";

export function AiTab({ dashboard }: { dashboard: UseAdminDashboardReturn }) {
  const {
    aiData,
    aiLoading,
    aiDiagnosticLoading,
    runAiDiagnostics,
    keysState
  } = dashboard;

  return (
    <div className="space-y-6">
      {aiLoading && !aiData ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
          <div className="h-40 bg-neutral-100 rounded-xl border"></div>
          <div className="h-40 bg-neutral-100 rounded-xl border"></div>
          <div className="h-40 bg-neutral-100 rounded-xl border"></div>
        </div>
      ) : aiData ? (
        <>
          {/* Seção 1: Métricas por Modelo */}
          <div>
            <h3 className="text-sm font-semibold text-neutral-500 mb-3 flex items-center gap-1.5">
              <BarChart2 className="h-3.5 w-3.5" />
              Métricas por Modelo
            </h3>
            
            {Object.keys(aiData.byModel || {}).length === 0 ? (
              <Card className="border-neutral-200 shadow-sm p-8 text-center text-neutral-500">
                Nenhuma métrica de modelo registrada no banco ainda.
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(aiData.byModel).map(([modelName, metrics]) => {
                  const total = metrics.successCount + metrics.errorsCount;
                  const successRate = total > 0 ? Math.round((metrics.successCount / total) * 100) : 0;
                  
                  // Formatar nome amigável do modelo
                  const displayModelName = modelName.replace(/_/g, ".");
                  
                  return (
                    <Card key={modelName} className="border-neutral-200/80 shadow-sm">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-sm font-semibold text-neutral-800 break-all">{displayModelName}</span>
                          <Badge className={
                            successRate >= 90 ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                            successRate >= 50 ? "bg-amber-50 text-amber-700 border-amber-200" :
                            "bg-rose-50 text-rose-700 border-rose-200"
                          }>
                            {successRate}% OK
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-neutral-500">
                          <span><span className="font-bold text-neutral-800 text-sm">{metrics.successCount}</span> ok</span>
                          <span><span className="font-bold text-rose-600 text-sm">{metrics.errorsCount}</span> erros</span>
                          <span className="ml-auto">{metrics.avgDurationMs ? `${(metrics.avgDurationMs / 1000).toFixed(2)}s` : "—"} latência</span>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          {/* Seção 2: Cadeia de Fallback e Configurações */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Cadeia de Fallback */}
            <Card className="border-neutral-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-neutral-700 flex items-center gap-1.5">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Hierarquia e Fallback
                </CardTitle>
                <CardDescription className="text-xs">
                  Rotação da esquerda para a direita em caso de falha ou rate limit.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-0">
                {/* Optimize Chain */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wide block">Otimização de currículo</span>
                  <div className="flex flex-wrap items-center gap-1.5 p-2.5 bg-neutral-50 rounded-lg border border-neutral-100">
                    {aiData.gatewayStatus.activeModelsOptimize.map((model, idx) => (
                      <div key={model} className="flex items-center gap-2">
                        <div className="px-2.5 py-1 bg-white border border-neutral-200 rounded-lg text-xs font-semibold shadow-sm text-neutral-700">
                          {model}
                          {idx === 0 && <span className="text-[9px] ml-1.5 text-brand bg-brand/10 px-1 py-0.5 rounded border border-brand/20 font-bold">Principal</span>}
                        </div>
                        {idx < aiData.gatewayStatus.activeModelsOptimize.length - 1 && (
                          <span className="text-neutral-400 font-bold text-xs">→</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Extract Chain */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wide block">Extração de dados</span>
                  <div className="flex flex-wrap items-center gap-1.5 p-2.5 bg-neutral-50 rounded-lg border border-neutral-100">
                    {aiData.gatewayStatus.activeModelsExtract.map((model, idx) => (
                      <div key={model} className="flex items-center gap-2">
                        <div className="px-2.5 py-1 bg-white border border-neutral-200 rounded-lg text-xs font-semibold shadow-sm text-neutral-700">
                          {model}
                          {idx === 0 && <span className="text-[9px] ml-1.5 text-accent bg-accent/10 px-1 py-0.5 rounded border border-accent/20 font-bold">Principal</span>}
                        </div>
                        {idx < aiData.gatewayStatus.activeModelsExtract.length - 1 && (
                          <span className="text-neutral-400 font-bold text-xs">→</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Variáveis de ambiente configuradas */}
                <div className="pt-2 border-t space-y-1">
                  <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wide block mb-2">.env</span>
                  {([
                    ["GEMINI_MODEL_OPTIMIZE", aiData.gatewayStatus.envConfig.GEMINI_MODEL_OPTIMIZE],
                    ["GEMINI_MODEL_EXTRACT", aiData.gatewayStatus.envConfig.GEMINI_MODEL_EXTRACT],
                    ["AI_MODEL_PRIMARY", aiData.gatewayStatus.envConfig.AI_MODEL_PRIMARY],
                    ["AI_MODEL_MEDIUM", aiData.gatewayStatus.envConfig.AI_MODEL_MEDIUM],
                    ["AI_MODEL_LIGHT", aiData.gatewayStatus.envConfig.AI_MODEL_LIGHT],
                    ["Fallback produção", aiData.gatewayStatus.envConfig.DEFAULT_OPTIMIZE_MODEL],
                  ] as [string, string | null][]).map(([key, val]) => (
                    <div key={key} className="flex justify-between items-center py-1 text-xs border-b border-neutral-100 last:border-0">
                      <span className="font-mono text-neutral-400">{key}</span>
                      <span className="font-medium text-neutral-700">{val || <span className="text-neutral-300 italic">—</span>}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Configurações do Gateway */}
            <Card className="border-neutral-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-neutral-700 flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5" />
                  Parâmetros do Gateway
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 rounded-lg border border-neutral-100 bg-neutral-50/50">
                    <span className="text-[10px] text-neutral-400 block">Tentativas máximas</span>
                    <span className="text-base font-bold text-neutral-800">{aiData.gatewayStatus.config.maxAttemptsTotal}</span>
                  </div>
                  <div className="p-3 rounded-lg border border-neutral-100 bg-neutral-50/50">
                    <span className="text-[10px] text-neutral-400 block">Chaves por request</span>
                    <span className="text-base font-bold text-neutral-800">{aiData.gatewayStatus.config.maxKeysPerRequest}</span>
                  </div>
                  <div className="p-3 rounded-lg border border-neutral-100 bg-neutral-50/50">
                    <span className="text-[10px] text-neutral-400 block">Timeout latência</span>
                    <span className="text-base font-bold text-neutral-800">{(aiData.gatewayStatus.config.maxLatencyMs / 1000).toFixed(1)}s</span>
                  </div>
                  <div className="p-3 rounded-lg border border-neutral-100 bg-neutral-50/50">
                    <span className="text-[10px] text-neutral-400 block">Cooldown 429</span>
                    <span className="text-base font-bold text-neutral-800">{(aiData.gatewayStatus.config.rateLimitCooldownMs / 1000).toFixed(0)}s</span>
                  </div>
                  <div className="p-3 rounded-lg border border-neutral-100 bg-neutral-50/50 col-span-2">
                    <span className="text-[10px] text-neutral-400 block">Cooldown chave banida (403)</span>
                    <span className="text-base font-bold text-neutral-800">{(aiData.gatewayStatus.config.forbiddenKeyCooldownMs / 60000).toFixed(0)} min</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Seção 3: Rotação de Chaves de API */}
          <Card className="border-neutral-200 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-neutral-700 flex items-center gap-1.5">
                <Network className="h-3.5 w-3.5" />
                Chaves de API Gemini
                <span className="ml-1 text-xs font-normal text-neutral-400">({aiData.gatewayStatus.totalKeys} cadastradas)</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-0 pt-0">
              {keysState.length === 0 ? (
                <div className="p-6 text-center text-neutral-500">
                  Nenhuma chave cadastrada! Certifique-se de configurar GEMINI_API_KEYS.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs text-neutral-600">
                    <thead>
                      <tr className="bg-neutral-50 border-y border-neutral-200 text-neutral-500 font-semibold">
                        <th className="py-3 px-6 text-center w-16">Índice</th>
                        <th className="py-3 px-6">Identificador (Hint)</th>
                        <th className="py-3 px-6 text-center">Status</th>
                        <th className="py-3 px-6">Cooldown Restante</th>
                      </tr>
                    </thead>
                    <tbody>
                      {keysState.map((k) => (
                        <tr key={k.index} className="border-b border-neutral-100 hover:bg-neutral-50/50 transition-all">
                          <td className="py-3 px-6 text-center font-bold text-neutral-800 bg-neutral-50/50">
                            {k.index}
                          </td>
                          <td className="py-3 px-6 font-mono text-sm">
                            {k.hint}
                          </td>
                          <td className="py-3 px-6 text-center">
                            {k.onCooldown ? (
                              <Badge className="bg-rose-50 text-rose-700 border-rose-200">
                                Em Cooldown
                              </Badge>
                            ) : (
                              <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200">
                                Ativa / Disponível
                              </Badge>
                            )}
                          </td>
                          <td className="py-3 px-6 font-semibold">
                            {k.onCooldown ? (
                              <span className="text-rose-600 flex items-center gap-1">
                                <Timer className="h-3.5 w-3.5 animate-pulse" />
                                {(k.cooldownRemainingMs / 1000).toFixed(0)}s
                              </span>
                            ) : (
                              <span className="text-neutral-400 italic">Disponível</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Seção 4: Diagnóstico on-demand */}
          <Card className="border-neutral-200 shadow-sm overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-sm font-semibold text-neutral-700 flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                    Diagnóstico de Conectividade
                  </CardTitle>
                  <CardDescription className="text-xs mt-0.5">Valida autenticidade e capacidade de geração de cada chave.</CardDescription>
                </div>
                <Button
                  onClick={() => void runAiDiagnostics()}
                  disabled={aiDiagnosticLoading}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 flex items-center gap-1.5 shadow-sm border border-emerald-700"
                >
                  <Activity className={`h-3.5 w-3.5 ${aiDiagnosticLoading ? "animate-spin" : ""}`} />
                  {aiDiagnosticLoading ? "Executando Testes..." : "Executar Diagnóstico"}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {aiDiagnosticLoading && (
                <div className="p-12 text-center text-neutral-500 space-y-3">
                  <div className="flex justify-center">
                    <div className="h-10 w-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                  <p className="font-semibold text-neutral-700">Testando cada chave contra a API Gemini...</p>
                  <p className="text-xs text-neutral-400">Esta operação realiza requisições ativas e pode demorar até 15 segundos.</p>
                </div>
              )}

              {!aiDiagnosticLoading && !aiData.lastDiagnostics && (
                <div className="p-8 text-center text-neutral-400 italic">
                  Nenhum diagnóstico executado nesta sessão. Clique no botão acima para iniciar os testes.
                </div>
              )}

              {!aiDiagnosticLoading && aiData.lastDiagnostics && (
                <div className="space-y-4 p-6">
                  {/* Diagnostic Summary Header */}
                  <div className="flex flex-wrap items-center gap-4 p-4 rounded-xl border border-neutral-200/60 bg-neutral-50/50">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-neutral-500 uppercase">Status Global:</span>
                      <Badge className={
                        aiData.lastDiagnostics.status === "ok" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                        aiData.lastDiagnostics.status === "degraded" ? "bg-amber-50 text-amber-700 border-amber-200" :
                        "bg-rose-50 text-rose-700 border-rose-200"
                      }>
                        {aiData.lastDiagnostics.status.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="text-neutral-400 text-xs hidden sm:inline">|</div>
                    <div className="text-xs text-neutral-600">
                      Chaves com listModels: <span className="font-bold text-neutral-800">{aiData.lastDiagnostics.summary.keysWithListModelsOk}/{aiData.lastDiagnostics.summary.totalKeys}</span>
                    </div>
                    <div className="text-neutral-400 text-xs hidden sm:inline">|</div>
                    <div className="text-xs text-neutral-600">
                      Chaves com geração: <span className="font-bold text-neutral-800">{aiData.lastDiagnostics.summary.keysWithGenerateProbeOk}/{aiData.lastDiagnostics.summary.totalKeys}</span>
                    </div>
                    <div className="text-neutral-400 text-xs hidden sm:inline">|</div>
                    <div className="text-xs text-neutral-400 ml-auto">
                      Último teste: {new Date(aiData.lastDiagnostics.timestamp).toLocaleString("pt-BR")}
                    </div>
                  </div>

                  {/* Diagnostics Table */}
                  <div className="overflow-x-auto border border-neutral-100 rounded-xl">
                    <table className="w-full text-left border-collapse text-xs text-neutral-600">
                      <thead>
                        <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-semibold">
                          <th className="py-3 px-6 text-center w-16">Chave</th>
                          <th className="py-3 px-6">Hint</th>
                          <th className="py-3 px-6 text-center">Teste listModels</th>
                          <th className="py-3 px-6 text-center">Teste generateProbe</th>
                          <th className="py-3 px-6">Detalhe de Erro / Informações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {aiData.lastDiagnostics.keys.map((keyDiag) => (
                          <tr key={keyDiag.keyIndex} className="border-b border-neutral-100 hover:bg-neutral-50/50 transition-all align-top">
                            <td className="py-3.5 px-6 text-center font-bold text-neutral-800 bg-neutral-50/10">
                              {keyDiag.keyIndex}
                            </td>
                            <td className="py-3.5 px-6 font-mono font-medium">
                              {keyDiag.keyHint}
                            </td>
                            <td className="py-3.5 px-6 text-center">
                              {keyDiag.listModels.ok ? (
                                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200">
                                  OK (200)
                                </Badge>
                              ) : (
                                <Badge className="bg-rose-50 text-rose-700 border-rose-200">
                                  FALHOU {keyDiag.listModels.statusCode ? `(${keyDiag.listModels.statusCode})` : ""}
                                </Badge>
                              )}
                            </td>
                            <td className="py-3.5 px-6 text-center">
                              {keyDiag.generateProbe.ok ? (
                                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200">
                                  OK ({keyDiag.generateProbe.model})
                                </Badge>
                              ) : (
                                <Badge className="bg-rose-50 text-rose-700 border-rose-200">
                                  FALHOU ({keyDiag.generateProbe.category})
                                </Badge>
                              )}
                            </td>
                            <td className="py-3.5 px-6 font-mono text-[10px] text-neutral-500 break-words max-w-xs leading-normal">
                              {keyDiag.listModels.error || keyDiag.generateProbe.error || (
                                <span className="text-emerald-600 font-sans italic font-normal">Chave totalmente operacional.</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      ) : (
        <div className="p-8 text-center text-neutral-500 border border-dashed rounded-xl bg-neutral-50">
          Falha ao carregar as informações do painel de IA. Tente novamente mais tarde.
        </div>
      )}
    </div>
  );
}
