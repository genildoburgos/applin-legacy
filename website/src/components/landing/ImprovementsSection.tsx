"use client";

import { LayoutGrid, Timer, ScanSearch, ShieldCheck, BriefcaseBusiness } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { motion, Variants } from "framer-motion";
import LandingCardsSlider from "./LandingCardsSlider";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

export default function ImprovementsSection() {
  const { t } = useSafeTranslation();

  const improvements = [
    {
      icon: LayoutGrid,
      title: t("improvements.features.organize.title"),
      description: t("improvements.features.organize.desc"),
      iconBg: "bg-muted border-border text-muted-foreground",
    },
    {
      icon: BriefcaseBusiness,
      title: t("improvements.features.write.title"),
      description: t("improvements.features.write.desc"),
      iconBg: "bg-muted border-border text-muted-foreground",
    },
    {
      icon: Timer,
      title: t("improvements.features.adapt.title"),
      description: t("improvements.features.adapt.desc"),
      iconBg: "bg-muted border-border text-muted-foreground",
    },
    {
      icon: ScanSearch,
      title: t("improvements.features.presentation.title"),
      description: t("improvements.features.presentation.desc"),
      iconBg: "bg-muted border-border text-muted-foreground",
    },
    {
      icon: ShieldCheck,
      title: t("improvements.features.compatibility.title"),
      description: t("improvements.features.compatibility.desc"),
      iconBg: "bg-muted border-border text-muted-foreground",
    },
  ];

  return (
    <section id="melhorias" className="py-20 md:py-28 bg-background">
      <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
            O que melhora
          </h2>
        </div>

        <motion.div
          variants={containerVariants}
          initial={false}
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          <LandingCardsSlider ariaLabel="Melhorias proporcionadas pelo Applin">
            {improvements.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <div key={index} className="px-1.5 py-1 md:px-2">
                  <motion.div variants={itemVariants} whileHover={{ y: -4 }} className="flex h-full flex-col">
                    <Card className="flex h-full min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-card/60 p-6 shadow-sm transition-all duration-300 hover:border-brand/30 hover:shadow-md">
                      <div className={`mb-5 flex size-11 items-center justify-center rounded-xl border transition-all duration-300 ${feature.iconBg}`}>
                        <IconComponent className="size-5 shrink-0" />
                      </div>
                      <h3 className="text-lg font-bold tracking-tight text-foreground">{feature.title}</h3>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
                    </Card>
                  </motion.div>
                </div>
              );
            })}
          </LandingCardsSlider>
        </motion.div>

        {/* CTA final padronizado */}
        <motion.div
          className="mt-16 flex justify-center"
          initial={false}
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
              href="/servicos"
              className="flex items-center gap-2"
            >
              {t("improvements.cta", { defaultValue: "Criar meu currículo grátis" })}
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
