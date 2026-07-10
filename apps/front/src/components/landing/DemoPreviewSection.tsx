"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion } from "framer-motion";
import { CheckCircle2, XCircle, Lock, Sparkles, AlertCircle, FileText, ArrowUpRight } from "lucide-react";
import { demoPreviewData } from "./demoPreviewData";
import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";
import { trackEvent } from "@/lib/analytics";

export default function DemoPreviewSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [displayScore, setDisplayScore] = useState(demoPreviewData.score.before);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setHasAnimated(true);
            trackEvent("visualizou_demo_preview");
            animate(demoPreviewData.score.before, demoPreviewData.score.value, {
              duration: 1.5,
              ease: "easeOut",
              onUpdate: (latest) => setDisplayScore(Math.round(latest)),
            });
          }
        });
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [hasAnimated]);

  const circumference = 2 * Math.PI * 32;
  const strokeDashoffset = circumference - (displayScore / 100) * circumference;

  return (
    <section
      id="demo-preview"
      ref={sectionRef}
      className="py-16 md:py-24 bg-muted/30 border-y border-border/50 overflow-hidden scroll-mt-20"
    >
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-brand/10 border border-brand/20 px-3.5 py-1 text-xs font-semibold text-brand">
            <AlertCircle className="size-3.5" />
            Exemplo ilustrativo — nenhum dado seu é enviado
          </div>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Como funciona na prática
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            Veja a análise detalhada gerada automaticamente para o perfil de Assistente Administrativo.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Job Description and Score Gauge */}
          <div className="lg:col-span-6 space-y-6">
            {/* Vaga Analisada Card */}
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Vaga Analisada
              </span>
              <h3 className="text-lg font-bold text-foreground mt-1">
                {demoPreviewData.job.title}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {demoPreviewData.job.company}
              </p>
              <div className="border-t border-border/60 my-4" />
              <p className="text-xs font-semibold text-foreground mb-2">Requisitos da vaga:</p>
              <ul className="space-y-2">
                {demoPreviewData.job.requirements.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <span className="size-1.5 rounded-full bg-brand mt-1.5 shrink-0" />
                    {req}
                  </li>
                ))}
              </ul>
            </div>

            {/* ATS Score Card */}
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row items-center gap-6">
              <div className="relative h-24 w-24 shrink-0">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 80 80">
                  <circle
                    cx="40"
                    cy="40"
                    r="32"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    className="text-slate-100 dark:text-slate-800"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="32"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="text-emerald-500 transition-all duration-75"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                    {displayScore}%
                  </span>
                  <span className="text-[8px] font-bold text-muted-foreground leading-none">
                    Compatibilidade
                  </span>
                </div>
              </div>
              <div className="flex-1 text-center sm:text-left">
                <h4 className="text-base font-bold text-foreground">Score de Compatibilidade</h4>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  A IA aumentou a aderência ao cargo adaptando a estrutura e as competências críticas descritas na vaga.
                </p>
                <div className="mt-3 flex flex-wrap gap-2 justify-center sm:justify-start">
                  <span className="inline-flex items-center gap-1 rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-400">
                    Antes: 41% 🔴
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                    Depois: 84% 🟢
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Keyword Chips */}
          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
              <h3 className="text-base font-bold text-foreground mb-4">Mapeamento de Palavras-Chave</h3>

              {/* Matched Keywords */}
              <div className="space-y-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="size-4" />
                  Palavras-chave incorporadas ({demoPreviewData.keywords.matched.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {demoPreviewData.keywords.matched.map((kw, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400"
                    >
                      <CheckCircle2 className="size-3 text-emerald-500" />
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-border/60 my-5" />

              {/* Missing Keywords */}
              <div className="space-y-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-500">
                  <XCircle className="size-4" />
                  Faltantes no currículo original ({demoPreviewData.keywords.missing.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {demoPreviewData.keywords.missing.map((kw, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 border border-rose-500/20 px-2.5 py-1 text-[11px] font-medium text-rose-600 dark:text-rose-400"
                    >
                      <XCircle className="size-3 text-rose-500" />
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Before / After Comparison */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {demoPreviewData.beforeAfter.map((section, idx) => (
            <div key={idx} className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm flex flex-col">
              <div className="bg-muted/40 border-b border-border/60 px-5 py-3.5">
                <span className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <Sparkles className="size-3.5 text-brand" />
                  {section.sectionTitle}
                </span>
              </div>
              <div className="grid grid-cols-1 divide-y divide-border/60 md:grid-cols-2 md:divide-y-0 md:divide-x flex-1">
                {/* Before */}
                <div className="p-5 flex flex-col justify-between">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-2">
                      Antes (Genérico)
                    </span>
                    <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground italic">
                      &ldquo;{section.before}&rdquo;
                    </p>
                  </div>
                </div>
                {/* After */}
                <div className="p-5 flex flex-col justify-between bg-emerald-500/5">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 mb-2">
                      Depois (Otimizado)
                    </span>
                    <p className="text-xs sm:text-sm leading-relaxed text-foreground font-medium">
                      &ldquo;{section.after}&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Blurred Mock Resume Sheet with Lock Overlay */}
        <div className="relative mt-8 max-w-2xl mx-auto rounded-2xl border border-border bg-card shadow-lg overflow-hidden h-[320px]">
          <div className="p-6 space-y-4 blur-[4px] opacity-40 select-none pointer-events-none">
            {/* Header */}
            <div className="border-b border-border pb-4">
              <div className="h-6 bg-foreground/20 rounded w-1/3 mb-2" />
              <div className="h-4 bg-muted-foreground/20 rounded w-1/4" />
            </div>
            {/* Professional Summary */}
            <div className="space-y-2">
              <div className="h-4 bg-foreground/10 rounded w-1/4 mb-3" />
              <div className="h-3 bg-muted-foreground/15 rounded w-full" />
              <div className="h-3 bg-muted-foreground/15 rounded w-5/6" />
            </div>
            {/* Experiences */}
            <div className="space-y-2 pt-2">
              <div className="h-4 bg-foreground/10 rounded w-1/4 mb-3" />
              <div className="h-4 bg-muted-foreground/20 rounded w-1/2" />
              <div className="h-3 bg-muted-foreground/15 rounded w-full" />
              <div className="h-3 bg-muted-foreground/15 rounded w-11/12" />
            </div>
          </div>

          {/* Lock overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/20 backdrop-blur-[2px] z-10 p-4 text-center">
            <div className="rounded-2xl bg-card border border-brand/20 p-6 shadow-xl max-w-sm flex flex-col items-center">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand border border-brand/20 mb-4">
                <Lock className="size-6" />
              </div>
              <h4 className="text-sm font-bold text-foreground mb-1">Currículo Completo Diagramado</h4>
              <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
                O layout pronto em PDF de alta qualidade e arquivo editável (Word) para você baixar.
              </p>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                Desbloqueie por {MICRO_SAAS_PRICE_LABEL}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
