"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion } from "framer-motion";
import { CheckCircle2, XCircle, Lock, AlertCircle } from "lucide-react";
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
      <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-brand/10 border border-brand/20 px-3.5 py-1 text-xs font-semibold text-brand">
            <AlertCircle className="size-3.5" />
            Exemplo ilustrativo — nenhum dado seu é enviado
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-4xl">
            Veja o resultado na prática
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
            Análise gerada para o perfil de <strong>Assistente Administrativo</strong>.
          </p>
        </div>

        {/* Score + Keywords — Compact layout */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 max-w-4xl mx-auto">
          {/* ATS Score Card */}
          <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm flex flex-col items-center text-center">
            <div className="relative h-28 w-28 mb-4">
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
                <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                  {displayScore}%
                </span>
                <span className="text-[9px] font-bold text-muted-foreground leading-none">
                  Compatibilidade
                </span>
              </div>
            </div>
            <h3 className="text-sm font-bold text-foreground">Score de Compatibilidade</h3>
            <div className="mt-3 flex flex-wrap gap-2 justify-center">
              <span className="inline-flex items-center rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-400">
                Antes: 41% 🔴
              </span>
              <span className="inline-flex items-center rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                Depois: 84% 🟢
              </span>
            </div>
          </div>

          {/* Keywords Card */}
          <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
            <h3 className="text-sm font-bold text-foreground mb-4">Palavras-Chave</h3>

            {/* Matched */}
            <div className="space-y-2 mb-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="size-3.5" />
                Incorporadas ({demoPreviewData.keywords.matched.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {demoPreviewData.keywords.matched.map((kw, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-400"
                  >
                    <CheckCircle2 className="size-2.5 text-emerald-500" />
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            <div className="border-t border-border/60 my-3" />

            {/* Missing */}
            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-500">
                <XCircle className="size-3.5" />
                Faltantes ({demoPreviewData.keywords.missing.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {demoPreviewData.keywords.missing.map((kw, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 text-[10px] font-medium text-rose-600 dark:text-rose-400"
                  >
                    <XCircle className="size-2.5 text-rose-500" />
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Blurred Mock Resume with Lock Overlay */}
        <div className="relative mt-8 max-w-xl mx-auto rounded-2xl border border-border bg-card shadow-lg overflow-hidden h-[260px]">
          <div className="p-6 space-y-4 blur-xs opacity-40 select-none pointer-events-none">
            {/* Header */}
            <div className="border-b border-border pb-4">
              <div className="h-5 bg-foreground/20 rounded w-1/3 mb-2" />
              <div className="h-3 bg-muted-foreground/20 rounded w-1/4" />
            </div>
            {/* Professional Summary */}
            <div className="space-y-2">
              <div className="h-3 bg-foreground/10 rounded w-1/4 mb-2" />
              <div className="h-2.5 bg-muted-foreground/15 rounded w-full" />
              <div className="h-2.5 bg-muted-foreground/15 rounded w-5/6" />
            </div>
            {/* Experiences */}
            <div className="space-y-2 pt-2">
              <div className="h-3 bg-foreground/10 rounded w-1/4 mb-2" />
              <div className="h-3 bg-muted-foreground/20 rounded w-1/2" />
              <div className="h-2.5 bg-muted-foreground/15 rounded w-full" />
              <div className="h-2.5 bg-muted-foreground/15 rounded w-11/12" />
            </div>
          </div>

          {/* Lock overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/20 backdrop-blur-[2px] z-10 p-4 text-center">
            <div className="rounded-2xl bg-card border border-brand/20 p-5 shadow-xl max-w-xs flex flex-col items-center">
              <div className="flex size-10 items-center justify-center rounded-xl bg-brand/10 text-brand border border-brand/20 mb-3">
                <Lock className="size-5" />
              </div>
              <h4 className="text-sm font-bold text-foreground mb-1">Currículo Completo</h4>
              <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                PDF diagramado + Word editável prontos para baixar.
              </p>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                Desbloqueie por {MICRO_SAAS_PRICE_LABEL}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
