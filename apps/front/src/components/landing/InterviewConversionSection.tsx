"use client";

import { motion } from "framer-motion";
import { TrendingUp, CheckCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useUtmParams } from "@/hooks/useUtmParams";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";

export default function InterviewConversionSection() {
  const { buildCanvasUrl } = useUtmParams();
  const { t } = useSafeTranslation();

  const bullets = [
    { boldKey: "metrics.bullets.keywords.bold", textKey: "metrics.bullets.keywords.text" },
    { boldKey: "metrics.bullets.readability.bold", textKey: "metrics.bullets.readability.text" },
    { boldKey: "metrics.bullets.confidence.bold", textKey: "metrics.bullets.confidence.text" },
    { boldKey: "metrics.bullets.honest.bold", textKey: "metrics.bullets.honest.text" },
  ];

  return (
    <section id="metricas-sucesso" className="py-16 md:py-24 bg-background">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">

          {/* Left side: text & bullets */}
          <div className="lg:col-span-6 space-y-5 text-left">
            <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
              {t("metrics.titlePrefix", { defaultValue: "Menos envio genérico. " })}{" "}
              <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">
                {t("metrics.titleHighlight", { defaultValue: "Mais chance de retorno." })}
              </span>
            </h2>

            <p className="text-base text-muted-foreground leading-relaxed md:text-lg">
              {t('metrics.description')}
            </p>

            {/* Bullets — sem divisor nem subtítulo intermediário */}
            <ul className="space-y-3 pt-1">
              {bullets.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle className="mt-[3px] size-4.5 shrink-0 text-primary" />
                  <span className="text-sm sm:text-base text-muted-foreground">
                    <strong className="text-foreground font-semibold">{t(item.boldKey)}</strong>
                    {t(item.textKey)}
                  </span>
                </li>
              ))}
            </ul>

            {/* CTA — padronizado com o restante da página */}
            <div className="!mt-12">
              <Button asChild variant="brand" size="lg" className="h-12 px-8 font-semibold">
                <Link href={buildCanvasUrl()}>
                  {t('hero.cta')}
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              {/* Footnote movida para baixo do CTA, longe do momento de decisão */}
              <p className="mt-3 text-xs text-muted-foreground/70 italic">
                {t('metrics.footnote')}
              </p>
            </div>
          </div>

          {/* Right side: charts */}
          <div className="lg:col-span-6 relative flex flex-col items-center justify-center min-h-[400px]">

            {/* Card 1: Recruiter Views */}
            <motion.div
              initial={{ opacity: 0, x: 25, y: -10 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="w-full max-w-[420px] rounded-xl border border-border/80 bg-card/60 p-5 shadow-sm relative z-20 md:-mr-12"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                    {t('metrics.chart1.label')}
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <h4 className="text-2xl font-black text-foreground">
                      {t('metrics.chart1.title')}
                    </h4>
                    <span className="text-sm font-bold text-amber-500">
                      {t('metrics.chart1.stat')}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-500 mt-1">
                    {t('metrics.chart1.trend')}
                    <span className="text-[10px] font-normal text-muted-foreground ml-1">
                      {t('metrics.chart1.trendSub')}
                    </span>
                  </span>
                </div>
                <div className="rounded-lg bg-amber-500/10 p-2 text-amber-500">
                  <TrendingUp className="size-4" />
                </div>
              </div>

              <div className="mt-6 h-28 w-full">
                <svg viewBox="0 0 330 120" className="w-full h-full">
                  {/* Grid lines */}
                  <line x1="30" y1="10" x2="320" y2="10" stroke="currentColor" strokeWidth="0.5" className="text-border/40" />
                  <line x1="30" y1="37" x2="320" y2="37" stroke="currentColor" strokeWidth="0.5" className="text-border/40" />
                  <line x1="30" y1="64" x2="320" y2="64" stroke="currentColor" strokeWidth="0.5" className="text-border/40" />
                  <line x1="30" y1="91" x2="320" y2="91" stroke="currentColor" strokeWidth="0.5" className="text-border/40" />
                  {/* Y-axis labels: 50, 25, 10, 0 */}
                  <text x="26" y="13" textAnchor="end" fontSize="7" className="fill-muted-foreground/60">50</text>
                  <text x="26" y="40" textAnchor="end" fontSize="7" className="fill-muted-foreground/60">25</text>
                  <text x="26" y="67" textAnchor="end" fontSize="7" className="fill-muted-foreground/60">10</text>
                  <text x="26" y="94" textAnchor="end" fontSize="7" className="fill-muted-foreground/60">0</text>
                  {/* Line: x positions for 6 weeks = 30, 88, 146, 204, 262, 320 */}
                  {/* Data values (views): 2, 4, 8, 14, 40, 48 → mapped to y in [10..91] */}
                  <path
                    d="M 30 88 L 88 84 L 146 77 L 204 64 L 262 14 L 320 10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="text-amber-500"
                  />
                  <circle cx="262" cy="14" r="4.5" className="fill-amber-500 stroke-background" strokeWidth="2" />
                  <circle cx="320" cy="10" r="4.5" className="fill-amber-500 stroke-background" strokeWidth="2" />
                  {/* X-axis week labels */}
                  <text x="30"  y="104" textAnchor="middle" fontSize="7" className="fill-muted-foreground/60">{t('metrics.weeks.w1')}</text>
                  <text x="88"  y="104" textAnchor="middle" fontSize="7" className="fill-muted-foreground/60">{t('metrics.weeks.w2')}</text>
                  <text x="146" y="104" textAnchor="middle" fontSize="7" className="fill-muted-foreground/60">{t('metrics.weeks.w3')}</text>
                  <text x="204" y="104" textAnchor="middle" fontSize="7" className="fill-muted-foreground/60">{t('metrics.weeks.w4')}</text>
                  <text x="262" y="104" textAnchor="middle" fontSize="7" className="fill-muted-foreground/60">{t('metrics.weeks.w5')}</text>
                  <text x="320" y="104" textAnchor="middle" fontSize="7" className="fill-muted-foreground/60">{t('metrics.weeks.w6')}</text>
                </svg>
              </div>
            </motion.div>

            {/* Card 2: Scheduled Interviews */}
            <motion.div
              initial={{ opacity: 0, x: -25, y: 15 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}
              className="w-full max-w-[420px] rounded-xl border border-border/80 bg-card/60 p-5 shadow-sm mt-6 relative z-10 md:self-end md:-mt-8 md:mr-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                    {t('metrics.chart2.label')}
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <h4 className="text-2xl font-black text-foreground">
                      {t('metrics.chart2.title')}
                    </h4>
                    <span className="text-sm font-bold text-amber-500">
                      {t('metrics.chart2.stat')}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-500 mt-1">
                    {t('metrics.chart2.trend')}
                    <span className="text-[10px] font-normal text-muted-foreground ml-1">
                      {t('metrics.chart2.trendSub')}
                    </span>
                  </span>
                </div>
                <div className="rounded-lg bg-amber-500/10 p-2 text-amber-500">
                  <TrendingUp className="size-4" />
                </div>
              </div>

              <div className="mt-6 h-28 w-full">
                <svg viewBox="0 0 330 120" className="w-full h-full">
                  {/* Grid lines */}
                  <line x1="30" y1="10" x2="320" y2="10" stroke="currentColor" strokeWidth="0.5" className="text-border/40" />
                  <line x1="30" y1="37" x2="320" y2="37" stroke="currentColor" strokeWidth="0.5" className="text-border/40" />
                  <line x1="30" y1="64" x2="320" y2="64" stroke="currentColor" strokeWidth="0.5" className="text-border/40" />
                  <line x1="30" y1="91" x2="320" y2="91" stroke="currentColor" strokeWidth="0.5" className="text-border/40" />
                  {/* Y-axis labels: 4, 2, 1, 0 */}
                  <text x="26" y="13" textAnchor="end" fontSize="7" className="fill-muted-foreground/60">4</text>
                  <text x="26" y="40" textAnchor="end" fontSize="7" className="fill-muted-foreground/60">2</text>
                  <text x="26" y="67" textAnchor="end" fontSize="7" className="fill-muted-foreground/60">1</text>
                  <text x="26" y="94" textAnchor="end" fontSize="7" className="fill-muted-foreground/60">0</text>
                  {/* Line: x positions for 6 weeks = 30, 88, 146, 204, 262, 320 */}
                  {/* Data values (interviews): 0, 0, 1, 1, 3, 4 → mapped to y in [10..91] */}
                  <path
                    d="M 30 91 L 88 91 L 146 78 L 204 78 L 262 23 L 320 10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="text-amber-500"
                  />
                  <circle cx="262" cy="23" r="4.5" className="fill-amber-500 stroke-background" strokeWidth="2" />
                  <circle cx="320" cy="10" r="4.5" className="fill-amber-500 stroke-background" strokeWidth="2" />
                  {/* X-axis week labels */}
                  <text x="30"  y="104" textAnchor="middle" fontSize="7" className="fill-muted-foreground/60">{t('metrics.weeks.w1')}</text>
                  <text x="88"  y="104" textAnchor="middle" fontSize="7" className="fill-muted-foreground/60">{t('metrics.weeks.w2')}</text>
                  <text x="146" y="104" textAnchor="middle" fontSize="7" className="fill-muted-foreground/60">{t('metrics.weeks.w3')}</text>
                  <text x="204" y="104" textAnchor="middle" fontSize="7" className="fill-muted-foreground/60">{t('metrics.weeks.w4')}</text>
                  <text x="262" y="104" textAnchor="middle" fontSize="7" className="fill-muted-foreground/60">{t('metrics.weeks.w5')}</text>
                  <text x="320" y="104" textAnchor="middle" fontSize="7" className="fill-muted-foreground/60">{t('metrics.weeks.w6')}</text>
                </svg>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
