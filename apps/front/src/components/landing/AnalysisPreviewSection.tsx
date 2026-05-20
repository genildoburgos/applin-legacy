"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Lightbulb,
  Sparkles,
  ArrowRight,
  Target,
  FileCheck2,
  BrainCircuit,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";

type TabType = "improvements" | "keywords" | "tips";

export default function AnalysisPreviewSection() {
  const [activeTab, setActiveTab] = useState<TabType>("improvements");

  // Animação de progresso do anel de score
  const score = 84;
  const circumference = 2 * Math.PI * 32;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <section id="analise-ats" className="py-16 md:py-24 bg-muted/30 border-y border-border/50">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header da Seção */}
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.05em] text-brand">
            MAIS QUE UMA ADAPTAÇÃO
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Tenha um relatório completo de compatibilidade da vaga
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            Você não recebe apenas um PDF novo. O Applin gera um diagnóstico
            detalhado mostrando o que melhorou, o score de aderência ao robô do RH (ATS) e dicas para a entrevista.
          </p>
        </div>

        {/* Grid Principal */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          {/* Lado Esquerdo: Simulador do Painel do App */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 p-5 sm:p-7 shadow-xl backdrop-blur-md"
            >
              {/* Header do Mock do App */}
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/60 pb-5">
                <div className="flex items-center gap-4">
                  {/* Círculo de Score Simulado */}
                  <div className="relative h-16 w-16 shrink-0">
                    <svg className="h-full w-full -rotate-90" viewBox="0 0 80 80">
                      <circle
                        cx="40"
                        cy="40"
                        r="32"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="5.5"
                        className="text-slate-200 dark:text-slate-800"
                      />
                      <motion.circle
                        cx="40"
                        cy="40"
                        r="32"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="5.5"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        whileInView={{ strokeDashoffset }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
                        className="text-emerald-500"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
                        {score}%
                      </span>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-foreground leading-tight">
                      Excelente alinhamento
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Vaga: Especialista de Atendimento & Sucesso
                    </p>
                  </div>
                </div>

                {/* Seletores interativos estilo Abas */}
                <div className="flex flex-wrap gap-1 rounded-lg bg-muted/80 p-1 sm:self-center">
                  <button
                    onClick={() => setActiveTab("improvements")}
                    className={cn(
                      "px-3 py-1.5 text-xs font-semibold rounded-md transition-all",
                      activeTab === "improvements"
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Melhorias
                  </button>
                  <button
                    onClick={() => setActiveTab("keywords")}
                    className={cn(
                      "px-3 py-1.5 text-xs font-semibold rounded-md transition-all",
                      activeTab === "keywords"
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Palavras-chave
                  </button>
                  <button
                    onClick={() => setActiveTab("tips")}
                    className={cn(
                      "px-3 py-1.5 text-xs font-semibold rounded-md transition-all",
                      activeTab === "tips"
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Dicas
                  </button>
                </div>
              </div>

              {/* Conteúdo Dinâmico das Abas com Animação */}
              <div className="min-h-[220px]">
                <AnimatePresence mode="wait">
                  {activeTab === "improvements" && (
                    <motion.div
                      key="improvements"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      <h5 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand">
                        <Sparkles className="size-3.5" />
                        O que a IA otimizou no seu currículo
                      </h5>
                      <ul className="space-y-3">
                        <li className="flex flex-col gap-0.5 border-l-2 border-brand/40 pl-3">
                          <span className="text-xs font-bold text-foreground">
                            Resumo Profissional Focado
                          </span>
                          <span className="text-xs text-muted-foreground leading-relaxed">
                            Substituímos termos vagos como &quot;busco novos desafios&quot; por
                            foco em resultados de retenção de clientes.
                          </span>
                        </li>
                        <li className="flex flex-col gap-0.5 border-l-2 border-brand/40 pl-3">
                          <span className="text-xs font-bold text-foreground">
                            Destaque quantitativo de conquistas
                          </span>
                          <span className="text-xs text-muted-foreground leading-relaxed">
                            Organizamos as experiências para mostrar que você reduziu o tempo de
                            resposta (SLA) de 24h para 2h.
                          </span>
                        </li>
                      </ul>
                    </motion.div>
                  )}

                  {activeTab === "keywords" && (
                    <motion.div
                      key="keywords"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      <h5 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="size-3.5" />
                        Palavras-chave críticas identificadas
                      </h5>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        A IA inseriu naturalmente estas palavras-chave exigidas pela vaga
                        para passar na triagem automática (ATS):
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {[
                          "Customer Success",
                          "Gestão de SLA",
                          "Redução de Churn",
                          "Zendesk / Salesforce",
                          "Net Promoter Score (NPS)",
                          "Atendimento Omnichannel",
                        ].map((kw) => (
                          <span
                            key={kw}
                            className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400"
                          >
                            <CheckCircle2 className="size-3 text-emerald-500" />
                            {kw}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "tips" && (
                    <motion.div
                      key="tips"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      <h5 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                        <Lightbulb className="size-3.5" />
                        Dicas e Pontos de Atenção para a Entrevista
                      </h5>
                      <div className="rounded-lg border border-amber-500/10 bg-amber-500/5 p-3.5">
                        <p className="text-xs text-foreground/90 leading-relaxed">
                          <strong>Pergunta provável:</strong> &quot;Como você lidava com metas de NPS em sua experiência anterior?&quot;
                        </p>
                        <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                          <strong>Dica de resposta:</strong> Destaque os resultados de satisfação que a IA formatou em sua última experiência profissional.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>

          {/* Lado Direito: Pilares do Diagnóstico */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex gap-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <FileCheck2 className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Aprovado pelos Robôs (ATS)
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                  O sistema de RH faz uma varredura automática em busca das palavras-chave da vaga. Nossa análise garante que você atinja a compatibilidade ideal sem inventar experiências.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand border border-brand/20">
                <BrainCircuit className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Revisão Transparente
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                  O painel mostra exatamente o que a inteligência artificial mudou e o motivo da melhoria. Você tem controle total para aceitar, recusar ou editar qualquer palavra no editor.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                <Target className="size-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Pronto para a Entrevista
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                  Ao saber o que a IA destacou no seu perfil, você ganha argumentos prontos e alinhados para convencer os entrevistadores e demonstrar os resultados corretos.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border/70 bg-card/70 p-4">
              <h4 className="text-sm font-bold text-foreground">Você recebe:</h4>
              <ul className="mt-3 space-y-2">
                {[
                  "Currículo adaptado para a vaga",
                  "Relatório de compatibilidade ATS",
                  "Palavras-chave identificadas",
                  "Sugestões de melhoria",
                  "Dicas para entrevista",
                  "PDF profissional pronto para baixar",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                    <span className="text-sm text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4">
              <Button asChild size="lg" className="w-full sm:w-auto h-12 font-semibold">
                <Link href="/cadastro">
                  Testar análise grátis
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
