"use client";

import { LayoutGrid, Timer, ScanSearch, ArrowRight } from "lucide-react";
import { GeminiIcon } from "@/components/ui/gemini-icon";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useUtmParams } from "@/hooks/useUtmParams";
import { useTranslation } from "react-i18next";
import { motion, Variants } from "framer-motion";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

export default function ImprovementsSection() {
  const { buildCanvasUrl } = useUtmParams();
  const { t } = useTranslation();

  const improvements = [
    {
      icon: LayoutGrid,
      title: t("improvements.features.templates.title", { defaultValue: "Modelos profissionais organizados" }),
      description: t("improvements.features.templates.desc", {
        defaultValue: "Não é um Word solto, é design pronto e diagramado profissionalmente para capturar a atenção.",
      }),
    },
    {
      icon: GeminiIcon,
      isGemini: true,
      title: t("improvements.features.ai.title", { defaultValue: "IA com Google Gemini™" }),
      description: t("improvements.features.ai.desc", {
        defaultValue: "IA avançada personalizando seu currículo especificamente para as exigências da vaga escolhida.",
      }),
    },
    {
      icon: Timer,
      title: t("improvements.features.speed.title", { defaultValue: "Pronto em 2 minutos" }),
      description: t("improvements.features.speed.desc", {
        defaultValue: "Esqueça as horas que você passaria brigando com a formatação no Canva ou no Word.",
      }),
    },
    {
      icon: ScanSearch,
      title: t("improvements.features.ats.title", { defaultValue: "Relatório de Compatibilidade ATS" }),
      description: t("improvements.features.ats.desc", {
        defaultValue: "Descubra seu score de aderência imediato — algo que ferramentas comuns não oferecem.",
      }),
    },
  ];

  return (
    <section id="melhorias" className="py-20 md:py-28 bg-background">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Cabeçalho padronizado com gradiente amarelo */}
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
            {t("improvements.titlePrefix", { defaultValue: "O que o Applin " })}{" "}
            <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">
              {t("improvements.titleHighlight", { defaultValue: "melhora no seu currículo" })}
            </span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            {t("improvements.subtitle", {
              defaultValue:
                "O Applin não inventa experiências. Ele usa suas informações reais para criar uma versão mais clara, objetiva e direcionada para a vaga escolhida.",
            })}
          </p>
        </div>

        {/* Grid de Diferenciais animado */}
        <motion.div
          className="grid gap-6 sm:grid-cols-2 max-w-5xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          {improvements.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{ y: -4 }}
                className="flex flex-col h-full"
              >
                <Card className="h-full rounded-2xl border border-border/80 bg-card/60 p-6 shadow-sm hover:border-brand/30 hover:shadow-md transition-all duration-300 group flex flex-col justify-between">
                  <div>
                    {/* Icon wrapper padronizado */}
                    <div className="mb-5 flex size-11 items-center justify-center rounded-xl border border-border bg-muted/50 text-brand group-hover:text-brand/80 group-hover:border-brand/30 transition-all duration-300">
                      <IconComponent className="size-5 shrink-0" />
                    </div>
                    <h3 className="text-lg font-bold tracking-tight text-foreground">
                      {feature.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* CTA final padronizado */}
        <motion.div
          className="mt-16 flex justify-center"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.4, delay: 0.25, ease: "easeOut" }}
        >
          <Button
            asChild
            size="lg"
            className="h-12 px-8 text-base font-semibold group"
          >
            <Link
              href={buildCanvasUrl()}
              className="flex items-center gap-2"
            >
              {t("improvements.cta", { defaultValue: "Gerar meu currículo grátis" })}
              <ArrowRight className="ml-1 h-4.5 w-4.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
