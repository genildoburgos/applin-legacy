"use client";

import { useMounted } from '@/hooks/useMounted';
import { motion, Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useUtmParams } from '@/hooks/useUtmParams';
import { CheckCircle2, ChevronRight, UploadCloud, FileText, ArrowRight } from "lucide-react";
import { GeminiIcon } from "@/components/ui/gemini-icon";
import { useTranslation } from "react-i18next";

const defaultSteps = [
  {
    number: "01",
    title: "Envie seu currículo",
    description: "Faça upload do seu currículo atual, mesmo que esteja desatualizado ou incompleto.",
  },
  {
    number: "02",
    title: "Cole a vaga de interesse",
    description: "Insira a descrição da vaga desejada. A IA analisa os requisitos e palavras-chave críticos.",
  },
  {
    number: "03",
    title: "Receba o currículo adaptado",
    description: "Suas experiências e conquistas são reordenadas e otimizadas especificamente para aquela vaga.",
  },
  {
    number: "04",
    title: "Aplique com vantagem",
    description: "Baixe o PDF diagramado profissionalmente e envie com a certeza de compatibilidade ATS.",
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

export interface ComoFuncionaSectionProps {
  steps?: {
    number: string;
    title: string;
    description: string;
  }[];
}

const gridColsMap: Record<number, string> = {
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
  5: "md:grid-cols-5",
};

export default function ComoFuncionaSection({ steps = defaultSteps }: ComoFuncionaSectionProps) {
  const { buildCanvasUrl } = useUtmParams();
  const { t } = useTranslation();
  const mounted = useMounted();

  if (!mounted) return null;

  const getStepMockup = (number: string) => {
    const containerClass = "relative w-full h-32 mb-5 rounded-xl bg-secondary/15 dark:bg-muted/5 overflow-hidden flex items-center justify-center p-4 transition-all duration-300 group-hover:bg-secondary/25";

    switch (number) {
      case "01":
        return (
          <div className={containerClass}>
            <div className="w-full max-w-[185px] bg-white dark:bg-muted/15 rounded-lg border border-border/40 p-2.5 flex items-center gap-3 shadow-xs transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-sm">
              <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                <UploadCloud className="size-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-xs font-semibold text-foreground truncate">{t('comoFunciona.mock1Filename')}</p>
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5 flex items-center gap-1.5">
                  <span className="relative flex size-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full size-1.5 bg-emerald-500"></span>
                  </span>
                  {t('comoFunciona.mock1Status')}
                </p>
              </div>
            </div>
          </div>
        );
      case "02":
        return (
          <div className={containerClass}>
            <div className="w-full max-w-[185px] bg-white dark:bg-muted/15 rounded-lg border border-border/40 p-2.5 flex flex-col gap-2 shadow-xs transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-sm">
              <div className="h-5 bg-muted/30 dark:bg-muted/20 rounded flex items-center px-2 justify-between">
                <span className="text-[10px] text-muted-foreground/80 font-medium truncate max-w-[90%]">{t('comoFunciona.mock2Title')}</span>
                <span className="size-1.5 rounded-full bg-primary" />
              </div>
              <div className="flex flex-wrap gap-1">
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 font-semibold">{t('comoFunciona.mock2Tag1')}</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-semibold">{t('comoFunciona.mock2Tag2')}</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground/90 font-semibold">{t('comoFunciona.mock2Tag3')}</span>
              </div>
            </div>
          </div>
        );
      case "03":
        return (
          <div className={containerClass}>
            <div className="flex items-center gap-2.5 transition-all duration-300 group-hover:-translate-y-1">
              <div className="flex flex-col items-center bg-white dark:bg-muted/15 rounded-lg border border-border/40 px-2.5 py-1.5 shadow-xs min-w-[62px] group-hover:shadow-sm transition-all duration-300">
                <span className="text-[9px] text-muted-foreground/80 font-medium mb-0.5">{t('comoFunciona.mock3Label1')}</span>
                <span className="text-xs font-bold text-red-500">32%</span>
              </div>
              <ArrowRight className="size-3.5 text-muted-foreground/40 shrink-0" />
              <div className="flex flex-col items-center bg-white dark:bg-muted/20 rounded-lg border border-primary/20 px-2.5 py-1.5 shadow-xs min-w-[62px] group-hover:shadow-sm transition-all duration-300">
                <span className="text-[9px] text-muted-foreground/80 font-medium mb-0.5">{t('comoFunciona.mock3Label2')}</span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">88%</span>
              </div>
            </div>
          </div>
        );
      case "04":
        return (
          <div className={containerClass}>
            <div className="w-full max-w-[185px] bg-white dark:bg-muted/15 rounded-lg border border-border/40 p-2.5 flex items-center justify-between gap-2 shadow-xs transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-sm">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="size-4 text-emerald-600 shrink-0" />
                <span className="text-xs font-semibold text-foreground truncate">{t('comoFunciona.mock4Filename')}</span>
              </div>
              <span className="text-[9px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded font-bold shrink-0 flex items-center gap-0.5">
                <CheckCircle2 className="size-2.5" /> {t('comoFunciona.mock4Status')}
              </span>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <section id="como-funciona" className="py-20 md:py-28 bg-background">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Cabeçalho */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
            {t('comoFunciona.sectionTitle')}{' '}
            <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">{t('comoFunciona.sectionSubtitle')}</span>
          </h2>
        </div>

        {/* Linha de Passos Horizontal no Desktop, Vertical no Mobile */}
        <motion.div
          className={`grid grid-cols-1 gap-8 ${gridColsMap[steps.length] || "md:grid-cols-4"} relative`}
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          {steps.map((step, idx) => {
            const isLast = idx === steps.length - 1;

            return (
              <motion.div
                key={step.number}
                variants={itemVariants}
                className="relative flex flex-col rounded-2xl border border-border/80 bg-card/60 p-6 shadow-sm hover:border-brand/30 hover:shadow-md transition-all duration-300 group"
              >
                {/* Indicador Numérico / Badge */}
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-3xl font-black tracking-tight text-brand/20 group-hover:text-brand/40 transition-colors">
                    {step.number}
                  </span>
                  {(step.number === "02" || step.number === "03") && (
                    <div className="flex items-center gap-1 rounded-full bg-blue-500/5 dark:bg-purple-500/5 border border-border/80 px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground select-none">
                      <GeminiIcon className="size-3 shrink-0" />
                      <span>Gemini™ AI</span>
                    </div>
                  )}
                </div>

                {/* Mockup visual do passo */}
                {getStepMockup(step.number)}

                <h3 className="mb-2 text-base font-bold tracking-tight text-foreground">
                  {step.title}
                </h3>
                
                <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>

                {/* Seta conetora para Desktop */}
                {!isLast ? (
                  <div className="hidden md:flex absolute top-1/2 -right-4 -translate-y-1/2 z-10 size-8 items-center justify-center rounded-full bg-background border border-border text-muted-foreground/60 shadow-sm">
                    <ChevronRight className="size-4" />
                  </div>
                ) : null}
              </motion.div>
            );
          })}
        </motion.div>



        {/* CTA inferior */}
        <motion.div
          className="mt-16 flex justify-center"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.4, delay: 0.25, ease: "easeOut" }}
        >
          <Button asChild size="lg" className="h-12 px-8 text-base font-semibold group">
            <Link href={buildCanvasUrl()}>
              {t('hero.cta')}
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
