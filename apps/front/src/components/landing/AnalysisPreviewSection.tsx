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
  FileText,
  ScanSearch,
  KeyRound,
  WandSparkles,
  MessageCircle,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useUtmParams } from "@/hooks/useUtmParams";

type TabType = "improvements" | "keywords" | "tips";

type Deliverable = {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
};

const deliverables: Deliverable[] = [
  { label: "Currículo alinhado à vaga", icon: FileText, badge: "Essencial" },
  { label: "Mais chance no filtro ATS", icon: ScanSearch },
  { label: "Palavras-chave no ponto certo", icon: KeyRound },
  { label: "Texto mais claro e convincente", icon: WandSparkles },
  { label: "Respostas mais fortes na entrevista", icon: MessageCircle, badge: "Mais usado" },
  { label: "PDF pronto para enviar hoje", icon: Download },
];

export default function AnalysisPreviewSection() {
  const [activeTab, setActiveTab] = useState<TabType>("improvements");
  const { buildCanvasUrl } = useUtmParams();

  const score = 84;
  const circumference = 2 * Math.PI * 32;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <section id="analise-ats" className="py-16 md:py-24 bg-muted/30 border-y border-border/50">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.05em] text-brand">
            MAIS QUE UMA ADAPTAÇÃO
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Veja seu Score ATS
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            Receba o currículo adaptado, o score de aderência e os ajustes que importam
            antes de enviar.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <motion.div
            className="lg:col-span-7"
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 p-5 sm:p-7 shadow-xl backdrop-blur-md">
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/60 pb-5">
                <div className="flex items-center gap-4">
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
                      Vaga: Especialista de Atendimento &amp; Sucesso
                    </p>
                  </div>
                </div>

                <div className="flex gap-1 rounded-lg bg-muted/80 p-1 sm:self-center">
                  {(["improvements", "keywords", "tips"] as TabType[]).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={cn(
                        "px-3 py-1.5 text-xs font-semibold rounded-md transition-all",
                        activeTab === tab
                          ? "bg-background text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {tab === "improvements" ? "Melhorias" : tab === "keywords" ? "Palavras-chave" : "Dicas"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="min-h-[180px]">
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
                        <Sparkles className="size-3.5" />O que a IA otimizou no seu currículo
                      </h5>
                      <ul className="space-y-3">
                        <li className="flex flex-col gap-0.5 border-l-2 border-brand/40 pl-3">
                          <span className="text-xs font-bold text-foreground">Resumo Profissional Focado</span>
                          <span className="text-xs text-muted-foreground leading-relaxed">
                            Substituímos termos vagos como &quot;busco novos desafios&quot; por foco em resultados de retenção de clientes.
                          </span>
                        </li>
                        <li className="flex flex-col gap-0.5 border-l-2 border-brand/40 pl-3">
                          <span className="text-xs font-bold text-foreground">Destaque quantitativo de conquistas</span>
                          <span className="text-xs text-muted-foreground leading-relaxed">
                            Organizamos as experiências para mostrar que você reduziu o tempo de resposta (SLA) de 24h para 2h.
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
                        A IA inseriu naturalmente estas palavras-chave exigidas pela vaga para passar na triagem automática (ATS):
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
                        Dicas e pontos de atenção para a entrevista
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
            </div>
          </motion.div>

          <motion.div
            className="lg:col-span-5 flex flex-col gap-4"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="flex gap-3.5">
              <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <FileCheck2 className="size-4.5" />
              </div>
              <div>
                <h3 className="text-[15px] font-bold text-foreground">Aprovado pelos robôs (ATS)</h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                  Seu currículo passa com mais segurança na triagem inicial da vaga.
                </p>
              </div>
            </div>

            <div className="flex gap-3.5">
              <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand border border-brand/20">
                <BrainCircuit className="size-4.5" />
              </div>
              <div>
                <h3 className="text-[15px] font-bold text-foreground">Revisão transparente</h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                  Você entende cada ajuste e mantém controle total do que será enviado.
                </p>
              </div>
            </div>

            <div className="flex gap-3.5">
              <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                <Target className="size-4.5" />
              </div>
              <div>
                <h3 className="text-[15px] font-bold text-foreground">Pronto para a entrevista</h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                  Você chega com argumentos claros para defender seus resultados com confiança.
                </p>
              </div>
            </div>

            <div className="h-px bg-border/60" />

            <Button asChild size="lg" className="h-12 w-full bg-brand text-brand-foreground shadow-md shadow-brand/20 hover:bg-brand/90 font-semibold">
              <Link href={buildCanvasUrl()}>
                Fazer minha análise grátis
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.15 }}
          className="mt-8"
        >
          <div className="w-full rounded-xl border border-border/70 bg-card/75 p-3.5 sm:p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-foreground/85">
              Resultado que você leva
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {deliverables.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex min-h-10 items-center gap-2 rounded-lg border border-border/70 bg-background/75 px-2.5 py-2"
                  >
                    <Icon className="size-3.5 shrink-0 text-brand" />
                    <span className="line-clamp-2 text-xs font-medium text-foreground/90 leading-snug">
                      {item.label}
                    </span>
                    {item.badge && (
                      <span className="ml-auto shrink-0 rounded-full bg-brand/10 px-1.5 py-0.5 text-[10px] font-semibold text-brand">
                        {item.badge}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}


