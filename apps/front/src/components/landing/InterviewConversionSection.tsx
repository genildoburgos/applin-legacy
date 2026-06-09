"use client";

import { motion } from "framer-motion";
import { TrendingUp, CheckCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useUtmParams } from "@/hooks/useUtmParams";

export default function InterviewConversionSection() {
  const { buildCanvasUrl } = useUtmParams();
  return (
    <section id="metricas-sucesso" className="py-16 md:py-24 bg-background">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          {/* Lado Esquerdo: Textos e Métricas */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="size-3.5" />
              Resultados Validados no Mercado
            </div>

            <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
              Menos envio genérico. Mais chance de retorno.
            </h2>

            <p className="text-base text-muted-foreground leading-relaxed md:text-lg">
              O Applin mostra o que ajustar para seu currículo passar melhor por sistemas de triagem e recrutadores.
            </p>

            <div className="h-px bg-border/60 my-2" />

            <h3 className="text-lg font-bold text-foreground">
              Depois de adaptar com o Applin:
            </h3>

            <ul className="space-y-4">
              {[
                {
                  bold: "Mais aderência à vaga",
                  text: " com palavras-chave e resultados melhor distribuídos."
                },
                {
                  bold: "Leitura mais rápida",
                  text: " para recrutadores entenderem seu fit em poucos segundos."
                },
                {
                  bold: "Mais confiança para aplicar",
                  text: " com currículo revisado e pronto para envio."
                },
                {
                  bold: "Sem mentiras",
                  text: " — destacamos as competências certas que você já possui."
                }
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle className="mt-[2px] size-5 shrink-0 text-emerald-500" />
                  <span className="text-sm sm:text-base text-muted-foreground">
                    <strong className="text-foreground font-semibold">{item.bold}</strong>
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>

            <p className="text-xs text-muted-foreground italic">
              Resultados variam por perfil e vaga, mas as otimizações seguem critérios usados em triagem e recrutamento.
            </p>

            <div className="pt-4">
              <Button asChild size="lg" className="h-12 font-semibold">
                <Link href={buildCanvasUrl()}>
                  Acelerar minha recolocação
                  <ArrowRight className="ml-2 h-4.5 w-4.5" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Lado Direito: Gráficos de Sucesso */}
          <div className="lg:col-span-6 relative flex flex-col items-center justify-center min-h-[400px]">
            {/* Card 1: Visualizações do Currículo (Superior) */}
            <motion.div
              initial={{ opacity: 0, x: 25, y: -10 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="w-full max-w-[420px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 shadow-lg relative z-20 md:-mr-12"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Visualizações por Recrutadores
                  </span>
                  <h4 className="mt-1 text-2xl font-black text-foreground">
                    Maior alcance
                  </h4>
                  <span className="inline-flex items-center gap-0.5 text-xs font-bold text-emerald-500 mt-1">
                    ▲ Tendência de alta
                    <span className="text-[10px] font-normal text-muted-foreground ml-1">
                      após adaptar o currículo
                    </span>
                  </span>
                </div>
                <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-500">
                  <TrendingUp className="size-4" />
                </div>
              </div>

              {/* Gráfico 1 */}
              <div className="mt-6 h-28 w-full">
                <svg viewBox="0 0 300 100" className="w-full h-full">
                  {/* Linhas de grade */}
                  <line x1="0" y1="20" x2="300" y2="20" stroke="currentColor" strokeWidth="0.5" className="text-slate-100 dark:text-slate-900" />
                  <line x1="0" y1="50" x2="300" y2="50" stroke="currentColor" strokeWidth="0.5" className="text-slate-100 dark:text-slate-900" />
                  <line x1="0" y1="80" x2="300" y2="80" stroke="currentColor" strokeWidth="0.5" className="text-slate-100 dark:text-slate-900" />
                  
                  {/* Linha do Gráfico */}
                  <path
                    d="M 10 90 L 70 85 L 130 78 L 190 68 L 250 15 L 290 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="text-emerald-500"
                  />

                  {/* Círculo do ponto alto */}
                  <circle cx="250" cy="15" r="4.5" className="fill-emerald-500 stroke-white dark:stroke-slate-950" strokeWidth="2" />
                  <circle cx="290" cy="12" r="4.5" className="fill-emerald-500 stroke-white dark:stroke-slate-950" strokeWidth="2" />
                </svg>
              </div>
            </motion.div>

            {/* Card 2: Entrevistas Agendadas (Inferior / Deslocado) */}
            <motion.div
              initial={{ opacity: 0, x: -25, y: 15 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}
              className="w-full max-w-[420px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 shadow-lg mt-6 relative z-10 md:self-end md:-mt-8 md:mr-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Entrevistas Agendadas
                  </span>
                  <h4 className="mt-1 text-2xl font-black text-foreground">
                    Mais convites
                  </h4>
                  <span className="inline-flex items-center gap-0.5 text-xs font-bold text-emerald-500 mt-1">
                    ▲ Tendência de alta
                    <span className="text-[10px] font-normal text-muted-foreground ml-1">
                      com melhor aderência
                    </span>
                  </span>
                </div>
                <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-500">
                  <TrendingUp className="size-4" />
                </div>
              </div>

              {/* Gráfico 2 */}
              <div className="mt-6 h-28 w-full">
                <svg viewBox="0 0 300 100" className="w-full h-full">
                  {/* Linhas de grade */}
                  <line x1="0" y1="20" x2="300" y2="20" stroke="currentColor" strokeWidth="0.5" className="text-slate-100 dark:text-slate-900" />
                  <line x1="0" y1="50" x2="300" y2="50" stroke="currentColor" strokeWidth="0.5" className="text-slate-100 dark:text-slate-900" />
                  <line x1="0" y1="80" x2="300" y2="80" stroke="currentColor" strokeWidth="0.5" className="text-slate-100 dark:text-slate-900" />

                  {/* Linha do Gráfico */}
                  <path
                    d="M 10 95 L 70 92 L 130 80 L 190 74 L 250 25 L 290 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="text-emerald-500"
                  />

                  {/* Ponto alto */}
                  <circle cx="250" cy="25" r="4.5" className="fill-emerald-500 stroke-white dark:stroke-slate-950" strokeWidth="2" />
                  <circle cx="290" cy="20" r="4.5" className="fill-emerald-500 stroke-white dark:stroke-slate-950" strokeWidth="2" />
                </svg>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
