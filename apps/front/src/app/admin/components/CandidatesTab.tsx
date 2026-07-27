import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Search, MapPin, Phone, Mail, 
  MessageSquare, Timer, TrendingUp, TrendingDown, Trash2
} from "lucide-react";
import type { UseAdminDashboardReturn } from "../types";
import { formatTouchSummary, getProbableOriginText } from "../lib/attributionDisplay";

export function CandidatesTab({ dashboard }: { dashboard: UseAdminDashboardReturn }) {
  const {
    filteredCandidates,
    searchCandidate,
    setSearchCandidate,
    selectedRegistrationDate,
    setSelectedRegistrationDate,
    registrationWindowDays,
    setRegistrationWindowDays,
    candCursor,
    loadingMoreCand,
    loadCandidates,
    handleViewResumes,
    formatDate,
    handleToggleWhatsappFollowUp,
    candidateStats,
    handleDeleteCandidate
  } = dashboard;

  return (
    <div className="flex flex-col gap-6">
      
      {/* Analytics section for Candidates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Geographic Distribution Card */}
        <Card className="shadow-sm border-neutral-200/80">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-neutral-500" />
              <CardTitle className="text-lg">Distribuição Geográfica</CardTitle>
            </div>
            <CardDescription>Principais regiões dos candidatos extraídas via IA.</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px] overflow-y-auto space-y-3 pr-1 text-sm text-neutral-600">
            {candidateStats?.geoDistribution && Object.keys(candidateStats.geoDistribution).length > 0 ? (
              (() => {
                const entries = Object.entries(candidateStats.geoDistribution)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 10);
                const total = entries.reduce((acc, [, val]) => acc + val, 0) || 1;
                return entries.map(([loc, count]) => {
                  const percent = ((count / total) * 100).toFixed(0);
                  return (
                    <div key={loc} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-neutral-700 truncate max-w-[200px]">{loc}</span>
                        <span className="text-neutral-500 font-mono">{count} ({percent}%)</span>
                      </div>
                      <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                        <div className="h-full bg-neutral-500 rounded-full" style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  );
                });
              })()
            ) : (
              <p className="text-center py-12 text-neutral-400">Nenhum dado geográfico disponível.</p>
            )}
          </CardContent>
        </Card>

        {/* Registrations Over Time Card */}
        <Card className="shadow-sm border-neutral-200/80">
          <CardHeader className="pb-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Timer className="h-5 w-5 text-neutral-500" />
                  <CardTitle className="text-lg">Registros ao Longo do Tempo</CardTitle>
                </div>
                <CardDescription className="mt-1">Volume diário, tendência e picos das gerações anônimas.</CardDescription>
              </div>
              <select
                value={registrationWindowDays}
                onChange={(event) => setRegistrationWindowDays(Number(event.target.value) as 7 | 15 | 30)}
                className="h-8 w-full rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-semibold text-neutral-700 outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/15 sm:w-auto"
                aria-label="Período do gráfico de registros"
              >
                <option value={7}>7 dias</option>
                <option value={15}>15 dias</option>
                <option value={30}>30 dias</option>
              </select>
            </div>
          </CardHeader>
          <CardContent className="h-[360px] flex flex-col justify-between text-sm text-neutral-600">
            {candidateStats?.registrationsOverTime && candidateStats.registrationsOverTime.length > 0 ? (
              (() => {
                const rawHistory = candidateStats.registrationsOverTime;
                const byDate = rawHistory.reduce<Record<string, number>>((acc, item) => {
                  acc[item.date] = item.count;
                  return acc;
                }, {});
                const dayMs = 86_400_000;
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const formatKey = (date: Date) => date.toISOString().split("T")[0];
                const formatShortDate = (dateKey: string) => {
                  const [, month, day] = dateKey.split("-");
                  return `${day}/${month}`;
                };
                const history = Array.from({ length: registrationWindowDays }, (_, index) => {
                  const dayOffset = registrationWindowDays - 1 - index;
                  const date = new Date(today.getTime() - dayOffset * dayMs);
                  const dateKey = formatKey(date);
                  return { date: dateKey, count: byDate[dateKey] ?? 0 };
                });
                const previousHistory = Array.from({ length: registrationWindowDays }, (_, index) => {
                  const dayOffset = registrationWindowDays * 2 - 1 - index;
                  const date = new Date(today.getTime() - dayOffset * dayMs);
                  const dateKey = formatKey(date);
                  return byDate[dateKey] ?? 0;
                });
                const counts = history.map((item) => item.count);
                const totalInWindow = counts.reduce((acc, value) => acc + value, 0);
                const previousTotal = previousHistory.reduce((acc, value) => acc + value, 0);
                const avgPerDay = totalInWindow / registrationWindowDays;
                const bestDay = history.reduce((best, item) => item.count > best.count ? item : best, history[0]);
                const trendPercent = previousTotal > 0
                  ? ((totalInWindow - previousTotal) / previousTotal) * 100
                  : totalInWindow > 0 ? 100 : 0;
                const maxVal = Math.max(...counts, 1);
                const movingAverage = counts.map((_, index) => {
                  const start = Math.max(0, index - 2);
                  const window = counts.slice(start, index + 1);
                  return window.reduce((acc, value) => acc + value, 0) / window.length;
                });
                const W = 520;
                const H = 190;
                const padX = 34;
                const padTop = 18;
                const padBottom = 44;
                const chartW = W - padX - 12;
                const chartH = H - padTop - padBottom;
                const pts = history.length;
                const xFor = (idx: number) => padX + (idx / (pts - 1 || 1)) * chartW;
                const yFor = (value: number) => padTop + chartH - (value / maxVal) * chartH;
                const linePath = history
                  .map((item, idx) => `${idx === 0 ? "M" : "L"}${xFor(idx).toFixed(1)},${yFor(item.count).toFixed(1)}`)
                  .join(" ");
                const averagePath = movingAverage
                  .map((value, idx) => `${idx === 0 ? "M" : "L"}${xFor(idx).toFixed(1)},${yFor(value).toFixed(1)}`)
                  .join(" ");
                const barGap = 4;
                const barWidth = Math.max(5, Math.min(18, chartW / pts - barGap));
                const yTicks = [maxVal, Math.ceil(maxVal / 2), 0].filter((value, idx, arr) => arr.indexOf(value) === idx);
                return (
                  <div className="flex flex-1 flex-col gap-4">
                    <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-y border-neutral-100 py-3 sm:grid-cols-4">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wide text-neutral-400">Período</span>
                        <strong className="mt-0.5 block text-lg text-neutral-900">{totalInWindow}</strong>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wide text-neutral-400">Média / dia</span>
                        <strong className="mt-0.5 block text-lg text-neutral-900">{avgPerDay.toFixed(1).replace(".", ",")}</strong>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wide text-neutral-400">Pico</span>
                        <strong className="mt-0.5 block text-lg text-neutral-900">{bestDay.count}</strong>
                        <span className="text-[10px] text-neutral-500">{formatShortDate(bestDay.date)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wide text-neutral-400">Vs. anterior</span>
                        <strong className={`mt-0.5 flex items-center gap-1 text-lg ${trendPercent >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                          {trendPercent >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                          {Math.abs(trendPercent).toFixed(0)}%
                        </strong>
                      </div>
                    </div>

                    <div className="min-h-0 flex-1 overflow-x-auto border-y border-neutral-100 bg-white py-3 [scrollbar-width:thin] md:rounded-lg md:border md:px-2">
                      <div
                        className="h-full"
                        style={{ minWidth: registrationWindowDays > 15 ? 680 : registrationWindowDays > 7 ? 560 : 420 }}
                      >
                        <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="img" aria-label={`Gerações anônimas nos últimos ${registrationWindowDays} dias`}>
                          <defs>
                            <linearGradient id="regBarGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#d99a00" stopOpacity="0.85" />
                              <stop offset="100%" stopColor="#d99a00" stopOpacity="0.28" />
                            </linearGradient>
                          </defs>
                          {yTicks.map((tick) => (
                            <g key={tick}>
                              <line
                                x1={padX}
                                x2={W - 12}
                                y1={yFor(tick)}
                                y2={yFor(tick)}
                                stroke="#e5e7eb"
                                strokeDasharray={tick === 0 ? "0" : "4 4"}
                              />
                              <text x={0} y={yFor(tick) + 4} fill="#9ca3af" fontSize="10" fontFamily="monospace">
                                {tick}
                              </text>
                            </g>
                          ))}
                          {history.map((item, idx) => {
                            const x = xFor(idx);
                            const y = yFor(item.count);
                            const barHeight = padTop + chartH - y;
                            const showLabel = item.count > 0 && (registrationWindowDays <= 15 || item.count === bestDay.count);
                            const isSelected = selectedRegistrationDate === item.date;
                            return (
                              <g
                                key={item.date}
                                role="button"
                                tabIndex={0}
                                className="cursor-pointer outline-none"
                                onClick={() => setSelectedRegistrationDate(isSelected ? null : item.date)}
                                onKeyDown={(event) => {
                                  if (event.key === "Enter" || event.key === " ") {
                                    event.preventDefault();
                                    setSelectedRegistrationDate(isSelected ? null : item.date);
                                  }
                                }}
                                aria-label={`Filtrar gerações de ${formatShortDate(item.date)}`}
                              >
                                {isSelected && (
                                  <rect
                                    x={x - Math.max(barWidth, 14) / 2 - 4}
                                    y={padTop - 8}
                                    width={Math.max(barWidth, 14) + 8}
                                    height={chartH + 16}
                                    rx="6"
                                    fill="#fef3c7"
                                    opacity="0.75"
                                  />
                                )}
                                <rect
                                  x={x - barWidth / 2}
                                  y={y}
                                  width={barWidth}
                                  height={Math.max(2, barHeight)}
                                  rx="3"
                                  fill={isSelected ? "#d99a00" : "url(#regBarGrad)"}
                                >
                                  <title>{`${formatShortDate(item.date)}: ${item.count} ${item.count === 1 ? "geração" : "gerações"}`}</title>
                                </rect>
                                {showLabel && (
                                  <text x={x} y={Math.max(10, y - 6)} textAnchor="middle" fill="#525252" fontSize="10" fontWeight="700">
                                    {item.count}
                                  </text>
                                )}
                              </g>
                            );
                          })}
                          <path d={averagePath} fill="none" stroke="#0f766e" strokeWidth="2" strokeDasharray="5 5" strokeLinecap="round" />
                          <path d={linePath} fill="none" stroke="#64748b" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
                          {history.map((item, idx) => {
                            const isSelected = selectedRegistrationDate === item.date;
                            return (
                              <circle
                                key={`${item.date}-point`}
                                cx={xFor(idx)}
                                cy={yFor(item.count)}
                                r={isSelected ? "5" : "3"}
                                fill={isSelected ? "#d99a00" : "#475569"}
                                stroke={isSelected ? "#ffffff" : "transparent"}
                                strokeWidth="2"
                                className="cursor-pointer"
                                onClick={() => setSelectedRegistrationDate(isSelected ? null : item.date)}
                              >
                                <title>{`${formatShortDate(item.date)}: ${item.count} ${item.count === 1 ? "geração" : "gerações"}`}</title>
                              </circle>
                            );
                          })}
                          {history.map((item, idx) => (
                            <text
                              key={`${item.date}-label`}
                              x={xFor(idx)}
                              y={H - (idx % 2 === 0 ? 22 : 8)}
                              textAnchor="middle"
                              fill={selectedRegistrationDate === item.date ? "#92400e" : "#9ca3af"}
                              fontSize={registrationWindowDays > 15 ? "8" : "9"}
                              fontWeight={selectedRegistrationDate === item.date ? "700" : "400"}
                              fontFamily="monospace"
                              className="cursor-pointer select-none"
                              onClick={() => setSelectedRegistrationDate(selectedRegistrationDate === item.date ? null : item.date)}
                            >
                              {formatShortDate(item.date)}
                            </text>
                          ))}
                        </svg>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-neutral-500">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-brand" /> Dia</span>
                        <span className="inline-flex items-center gap-1"><span className="h-0.5 w-4 border-t-2 border-dashed border-teal-700" /> Média 3 dias</span>
                        <span className="inline-flex items-center gap-1"><span className="h-0.5 w-4 bg-slate-500" /> Tendência</span>
                      </div>
                      <span className="font-mono text-neutral-400">Total histórico: {candidateStats.totalCandidates}</span>
                    </div>
                  </div>
                );
              })()
            ) : (
              <p className="text-center py-12 text-neutral-400">Sem dados temporais disponíveis.</p>
            )}
          </CardContent>
        </Card>

      </div>

      <Card className="shadow-sm border-neutral-200/80 w-full overflow-hidden">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <CardTitle className="text-lg">Gerações Anônimas</CardTitle>
              <CardDescription>Perfis anônimos criados pelo fluxo público `/canvas` (formato <code>anon_email</code>).</CardDescription>
              {selectedRegistrationDate && (
                <div className="mt-2 inline-flex flex-wrap items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                  <span>
                    Filtrando {filteredCandidates.length} {filteredCandidates.length === 1 ? "perfil" : "perfis"} de {selectedRegistrationDate.split("-").reverse().join("/")}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedRegistrationDate(null)}
                    className="rounded-md px-1.5 py-0.5 text-amber-900 underline underline-offset-2 hover:bg-amber-100"
                  >
                    Limpar
                  </button>
                </div>
              )}
            </div>
            
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <Input
                type="date"
                value={selectedRegistrationDate ?? ""}
                onChange={(event) => setSelectedRegistrationDate(event.target.value || null)}
                className="w-full sm:w-36"
                aria-label="Filtrar gerações por data"
              />
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-neutral-400" />
                <Input
                  placeholder="Pesquisar candidato por nome, e-mail..."
                  value={searchCandidate}
                  onChange={(e) => setSearchCandidate(e.target.value)}
                  className="pl-9 w-full"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-0">
          {filteredCandidates.length === 0 ? (
            <div className="text-center py-12 text-neutral-400 border-t border-neutral-100">
              <p className="font-semibold text-neutral-500">Nenhum candidato encontrado</p>
              <p className="text-xs text-neutral-400 mt-1">Não há perfis criados no momento.</p>
            </div>
          ) : (
            <div className="border-t border-neutral-100">
              {/* Mobile layout */}
              <div className="divide-y divide-neutral-100 px-3 md:hidden">
                {filteredCandidates.map((cand) => (
                  <div key={cand.id} className="py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold leading-snug text-neutral-900">
                          {cand.name || "Sem nome"}
                        </h3>
                        <span className="mt-1 flex min-w-0 items-center gap-1.5 text-xs font-medium text-neutral-700">
                          <Mail className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                          <span className="truncate">{cand.email || "Não informado"}</span>
                        </span>
                      </div>
                      <span className="shrink-0 text-[10px] font-mono font-semibold text-neutral-500">
                        {new Date(cand.createdAt).toLocaleDateString("pt-BR")}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-1.5 text-xs text-neutral-600">
                      <div className="inline-flex w-fit rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[10px] font-bold text-neutral-600">
                        {getProbableOriginText(cand)}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-neutral-400" />
                        {cand.phoneE164 || <span className="italic text-neutral-400">Telefone não informado</span>}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-neutral-400" />
                          {cand.location || <span className="italic text-neutral-400">Localização não informada</span>}
                      </div>
                      {(cand.landingPage || cand.referrer || cand.firstTouch || cand.lastTouch) && (
                        <div className="rounded-lg border border-neutral-100 bg-white p-2 text-[10px] text-neutral-500">
                          {cand.firstTouch && <span className="block">First: {formatTouchSummary(cand.firstTouch)}</span>}
                          {cand.lastTouch && <span className="block">Last: {formatTouchSummary(cand.lastTouch)}</span>}
                          {cand.landingPage && <span className="block">Landing: {cand.landingPage}</span>}
                          {cand.referrer && <span className="block truncate">Referrer: {cand.referrer}</span>}
                        </div>
                      )}
                      <div className="truncate font-mono text-[10px] text-neutral-400" title={cand.userId}>
                        {cand.userId}
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-2 xs:grid-cols-3">
                      {cand.phoneE164 ? (() => {
                        const cleanPhone = cand.phoneE164.replace(/\D/g, "");
                        const text = `Fala, ${cand.name || "tudo bem"}! Aqui é o Genildo do Applin. Tudo bem? Vi que você usou nossa ferramenta para gerar um currículo otimizado com IA. Conseguiu enviar para as suas candidaturas?`;
                        return (
                          <a
                            href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-emerald-500 bg-emerald-50 px-3 text-sm font-bold text-emerald-700 transition-all hover:bg-emerald-100 active:scale-[0.99]"
                            title="Iniciar conversa no WhatsApp (Mensagem Geral)"
                          >
                            <MessageSquare className="h-4 w-4" />
                            WhatsApp
                          </a>
                        );
                      })() : (
                        <span className="inline-flex h-11 items-center justify-center rounded-lg border border-neutral-200 bg-white px-3 text-sm font-semibold italic text-neutral-400">
                          Sem telefone
                        </span>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => void handleViewResumes(cand)}
                        className="h-11 border-neutral-300 bg-white text-sm font-bold text-neutral-800 hover:border-brand/50 hover:bg-brand/5 hover:text-brand active:scale-[0.99]"
                      >
                        Ver Currículo / Vaga
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          if (window.confirm("Atenção: Deletar o candidato também excluirá permanentemente todos os seus currículos e vagas otimizadas. Deseja continuar?")) {
                            void handleDeleteCandidate(cand.id);
                          }
                        }}
                        className="h-11 font-bold text-sm text-white hover:opacity-95 active:scale-[0.99] flex items-center justify-center gap-1.5"
                      >
                        <Trash2 className="h-4 w-4" /> Excluir
                      </Button>
                    </div>

                    <label className="mt-3 flex h-10 items-center justify-between text-xs font-semibold text-neutral-600">
                      <span>Contatado no WhatsApp</span>
                      <input
                        type="checkbox"
                        checked={cand.whatsappFollowUp || false}
                        onChange={() => void handleToggleWhatsappFollowUp(cand.id, cand.whatsappFollowUp || false)}
                        className="h-5 w-5 cursor-pointer rounded border-neutral-300 text-brand accent-brand focus:ring-brand"
                      />
                    </label>
                  </div>
                ))}
              </div>

              {/* Desktop layout */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left border-collapse text-xs text-neutral-600">
                  <thead>
                    <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-semibold">
                      <th className="py-3 px-6">Nome</th>
                      <th className="py-3 px-6">E-mail</th>
                      <th className="py-3 px-6">Telefone</th>
                      <th className="py-3 px-6">Localização</th>
                      <th className="py-3 px-6">Atribuição</th>
                      <th className="py-3 px-6">Criado em</th>
                      <th className="py-3 px-6">User ID</th>
                      <th className="py-3 px-6 text-center">Falar no WA</th>
                      <th className="py-3 px-6 text-center">Contatado (WA)</th>
                      <th className="py-3 px-6 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCandidates.map((cand) => (
                      <tr key={cand.id} className="border-b border-neutral-100 hover:bg-neutral-50/50 transition-all">
                        <td className="py-3.5 px-6 font-semibold text-neutral-900">
                          {cand.name || <span className="text-neutral-400 italic">Sem nome</span>}
                        </td>
                        <td className="py-3.5 px-6">
                          <span className="flex items-center gap-1.5 text-neutral-800 font-medium max-w-[180px] truncate" title={cand.email}>
                            <Mail className="h-3.5 w-3.5 text-neutral-400" />
                            {cand.email || <span className="text-neutral-400 italic">Não informado</span>}
                          </span>
                        </td>
                        <td className="py-3.5 px-6">
                          {cand.phoneE164 ? (
                            <span className="flex items-center gap-1.5 text-neutral-600">
                              <Phone className="h-3.5 w-3.5 text-neutral-400" />
                              {cand.phoneE164}
                            </span>
                          ) : (
                            <span className="text-neutral-400 italic">Não informado</span>
                          )}
                        </td>
                        <td className="py-3.5 px-6">
                          {cand.location ? (
                            <span className="flex items-center gap-1.5 text-neutral-600">
                              <MapPin className="h-3.5 w-3.5 text-neutral-400" />
                              {cand.location}
                            </span>
                          ) : (
                            <span className="text-neutral-400 italic">Não informado</span>
                          )}
                        </td>
                        <td className="py-3.5 px-6">
                          <span className="inline-flex rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[10px] font-bold text-neutral-600">
                            {getProbableOriginText(cand)}
                          </span>
                          <span className="mt-1 block text-[10px] font-semibold uppercase text-neutral-400">First</span>
                          <span className="block max-w-[220px] truncate font-mono text-[11px] text-neutral-700" title={formatTouchSummary(cand.firstTouch) ?? "Não capturado"}>
                            {formatTouchSummary(cand.firstTouch) ?? "Não capturado"}
                          </span>
                          <span className="mt-1 block text-[10px] font-semibold uppercase text-neutral-400">Last</span>
                          <span className="block max-w-[220px] truncate font-mono text-[11px] text-neutral-700" title={formatTouchSummary(cand.lastTouch) ?? "Não capturado"}>
                            {formatTouchSummary(cand.lastTouch) ?? "Não capturado"}
                          </span>
                          {(cand.landingPage || cand.referrer) && (
                            <span className="mt-1 block max-w-[220px] truncate text-[10px] text-neutral-400" title={`${cand.landingPage || ""} ${cand.referrer || ""}`}>
                              {cand.landingPage || "sem landing"} · {cand.referrer || "sem referrer"}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-6 text-neutral-500">
                          {formatDate(cand.createdAt)}
                        </td>
                        <td className="py-3.5 px-6 font-mono text-[10px] text-neutral-400 max-w-[150px] truncate" title={cand.userId}>
                          {cand.userId}
                        </td>
                        <td className="py-3.5 px-6 text-center">
                          {cand.phoneE164 ? (() => {
                            const cleanPhone = cand.phoneE164.replace(/\D/g, "");
                            const text = `Fala, ${cand.name || "tudo bem"}! Aqui é o Genildo do Applin. Tudo bem? Vi que você usou nossa ferramenta para gerar um currículo otimizado com IA. Conseguiu enviar para as suas candidaturas?`;
                            return (
                              <a
                                href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-600 hover:text-emerald-700 transition-all"
                                title="Iniciar conversa no WhatsApp (Mensagem Geral)"
                              >
                                <MessageSquare className="h-4 w-4" />
                              </a>
                            );
                          })() : (
                            <span className="text-neutral-300 italic text-[10px]">Sem tel</span>
                          )}
                        </td>
                        <td className="py-3.5 px-6 text-center">
                          <input
                            type="checkbox"
                            checked={cand.whatsappFollowUp || false}
                            onChange={() => void handleToggleWhatsappFollowUp(cand.id, cand.whatsappFollowUp || false)}
                            className="h-4.5 w-4.5 rounded border-neutral-300 text-brand focus:ring-brand accent-brand cursor-pointer transition-all"
                          />
                        </td>
                        <td className="py-3.5 px-6 text-right whitespace-nowrap flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="xs"
                            onClick={() => void handleViewResumes(cand)}
                            className="h-8 px-3 font-semibold border-neutral-300 hover:border-brand/40 text-neutral-700 hover:text-brand hover:bg-brand/5"
                          >
                            Ver Currículo / Vaga
                          </Button>
                          <Button
                            variant="ghost"
                            size="xs"
                            onClick={() => {
                              if (window.confirm("Atenção: Deletar o candidato também excluirá permanentemente todos os seus currículos e vagas otimizadas. Deseja continuar?")) {
                                void handleDeleteCandidate(cand.id);
                              }
                            }}
                            className="h-8 w-8 p-0 text-neutral-400 hover:text-rose-600 hover:bg-rose-50"
                            title="Excluir Candidato"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {candCursor && (
            <div className="flex justify-center p-4 border-t border-neutral-100">
              <Button 
                variant="outline" 
                onClick={() => void loadCandidates(candCursor, true)}
                disabled={loadingMoreCand}
                className="text-xs font-semibold px-6"
              >
                {loadingMoreCand ? "Carregando..." : "Carregar Mais Candidatos"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
