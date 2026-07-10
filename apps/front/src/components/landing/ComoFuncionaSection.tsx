"use client";

import { motion, Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useUtmParams } from '@/hooks/useUtmParams';
import { ArrowRight, CheckCircle2, ChevronRight } from "lucide-react";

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
  return (
    <section id="como-funciona" className="py-16 md:py-24 bg-background">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Cabeçalho */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.05em] text-brand">
            PASSO A PASSO
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Adapte em poucos minutos
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            Envie o currículo, cole a vaga e receba uma versão pronta para revisar.
          </p>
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
                className="relative flex flex-col rounded-2xl border border-border/80 bg-card/60 p-6 shadow-sm hover:border-brand/30 transition-all group"
              >
                {/* Indicador Numérico / Badge */}
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-3xl font-black tracking-tight text-brand/20 group-hover:text-brand/40 transition-colors">
                    {step.number}
                  </span>
                  {isLast ? (
                    <div className="flex size-7 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                      <CheckCircle2 className="size-4" />
                    </div>
                  ) : null}
                </div>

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

        {steps.length === 5 && (
          <div className="mt-12 text-center max-w-3xl mx-auto border border-brand/20 bg-brand/5 p-5 rounded-2xl">
            <p className="text-sm md:text-base font-medium text-foreground">
              <strong>Crie o hábito da aprovação:</strong> Sempre que encontrar uma nova vaga no LinkedIn, Gupy ou Indeed, não envie o mesmo arquivo. Passe aqui, adapte em ~2 minutos e concorra com vantagem real. Até 3 análises gratuitas por hora.
            </p>
          </div>
        )}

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
              Começar adaptação grátis
              <ArrowRight className="ml-2 h-4.5 w-4.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
