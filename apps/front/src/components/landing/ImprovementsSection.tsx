"use client";

import { LayoutGrid, Timer, ScanSearch, ShieldCheck } from "lucide-react";
import { GeminiIcon } from "@/components/ui/gemini-icon";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useUtmParams } from "@/hooks/useUtmParams";
import { useTranslation } from "react-i18next";
import { useMounted } from '@/hooks/useMounted';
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
  const mounted = useMounted();

  const improvements = [
    {
      icon: LayoutGrid,
      title: t("improvements.features.templates.title", { defaultValue: "Modelos profissionais organizados" }),
      description: t("improvements.features.templates.desc", {
        defaultValue: "Não é um Word solto, é design pronto e diagramado profissionalmente para capturar a atenção.",
      }),
      iconBg: "bg-blue-500/10 dark:bg-blue-500/20 border-blue-500/20 text-blue-600 dark:text-blue-400 group-hover:bg-blue-500/15 group-hover:border-blue-500/40",
    },
    {
      icon: GeminiIcon,
      isGemini: true,
      title: t("improvements.features.ai.title", { defaultValue: "IA com Google Gemini™" }),
      description: t("improvements.features.ai.desc", {
        defaultValue: "IA avançada personalizando seu currículo especificamente para as exigências da vaga escolhida.",
      }),
      iconBg: "bg-amber-500/15 dark:bg-amber-500/25 border-amber-500/30 text-amber-600 dark:text-amber-500 group-hover:bg-amber-500/20 group-hover:border-amber-500/50",
      highlighted: true,
      badge: t("improvements.features.ai.badge", { defaultValue: "Tecnologia Principal" }),
    },
    {
      icon: Timer,
      title: t("improvements.features.speed.title", { defaultValue: "Pronto em 2 minutos" }),
      description: t("improvements.features.speed.desc", {
        defaultValue: "Esqueça as horas que você passaria brigando com a formatação no Canva ou no Word.",
      }),
      iconBg: "bg-indigo-500/10 dark:bg-indigo-500/20 border-indigo-500/20 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-500/15 group-hover:border-indigo-500/40",
    },
    {
      icon: ScanSearch,
      title: t("improvements.features.ats.title", { defaultValue: "Relatório de Compatibilidade ATS" }),
      description: t("improvements.features.ats.desc", {
        defaultValue: "Descubra seu score de aderência imediato — algo que ferramentas comuns não oferecem.",
      }),
      iconBg: "bg-emerald-500/10 dark:bg-emerald-500/20 border-emerald-500/20 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-500/15 group-hover:border-emerald-500/40",
      isAts: true,
    },
    {
      icon: ShieldCheck,
      title: t("improvements.features.noRiskAi.title", { defaultValue: "Sem risco de ser descartado por usar IA" }),
      description: t("improvements.features.noRiskAi.desc", {
        defaultValue: "Nenhum ATS sinaliza texto gerado por IA. O motivo real de descarte é falta de aderência à vaga — não o uso da ferramenta.",
      }),
      iconBg: "bg-purple-500/10 dark:bg-purple-500/20 border-purple-500/20 text-purple-600 dark:text-purple-400 group-hover:bg-purple-500/15 group-hover:border-purple-500/40",
    },
  ];

  if (!mounted) return null;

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

        {/* Grid de Diferenciais animado - layout centralizado para linhas incompletas */}
        <motion.div
          className="grid gap-6 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-5 max-w-7xl mx-auto"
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
                className={`flex flex-col h-full col-span-1 sm:col-span-2 lg:col-span-2 xl:col-span-1 ${
                  index === 3 ? "lg:col-start-2 xl:col-start-auto" : ""
                } ${index === 4 ? "sm:col-start-2 lg:col-start-auto" : ""}`}
              >
                <Card className={`h-full rounded-2xl border transition-all duration-300 group flex flex-col justify-between p-6 relative overflow-hidden ${
                  feature.highlighted
                    ? "border-amber-500/30 dark:border-amber-500/20 bg-linear-to-b from-amber-500/[0.04] to-card/60 shadow-[0_0_15px_rgba(245,158,11,0.06)] hover:border-amber-500/50 hover:shadow-[0_0_20px_rgba(245,158,11,0.1)]"
                    : "border-border/80 bg-card/60 shadow-sm hover:border-brand/30 hover:shadow-md"
                }`}>
                  {feature.badge && (
                    <span className={`absolute top-3 right-3 text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full border ${
                      feature.highlighted
                        ? "text-amber-600 dark:text-amber-400 bg-amber-500/10 dark:bg-amber-500/20 border-amber-500/20"
                        : "text-muted-foreground bg-muted border-border"
                    }`}>
                      {feature.badge}
                    </span>
                  )}
                  <div className="flex flex-col h-full justify-between">
                    <div>
                      {/* Icon wrapper personalizado com as cores diferenciadas */}
                      <div className={`mb-5 flex size-11 items-center justify-center rounded-xl border transition-all duration-300 ${feature.iconBg}`}>
                        <IconComponent className="size-5 shrink-0" />
                      </div>
                      <h3 className="text-lg font-bold tracking-tight text-foreground">
                        {feature.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        {feature.description}
                      </p>
                    </div>

                    {/* Mini-visual de prova para o card de ATS */}
                    {feature.isAts && (
                      <div className="mt-4 flex items-center gap-1.5 bg-muted/30 dark:bg-muted/15 rounded-lg p-2 border border-border/40 w-fit">
                        <div className="text-center">
                          <span className="text-[9px] font-bold text-red-500 bg-red-500/10 px-1 py-0.5 rounded border border-red-500/20">32%</span>
                        </div>
                        <span className="text-muted-foreground text-[10px] font-semibold">→</span>
                        <div className="text-center">
                          <span className="text-[9px] font-bold text-emerald-500 bg-emerald-500/10 px-1 py-0.5 rounded border border-emerald-500/20 shadow-[0_0_6px_rgba(16,185,129,0.15)]">84%</span>
                        </div>
                        <span className="text-[10px] text-muted-foreground font-semibold ml-1">Score ATS</span>
                      </div>
                    )}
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
              {t("improvements.cta", { defaultValue: "Testar grátis agora →" })}
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
