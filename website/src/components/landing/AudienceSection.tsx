"use client";

import { Card } from "@/components/ui/card";
import { GraduationCap, ArrowRightLeft, ArrowRight, BriefcaseBusiness, History, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import LandingCardsSlider from "./LandingCardsSlider";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

const iconStyles = [
  "border-border bg-muted text-muted-foreground",
  "border-border bg-muted text-muted-foreground",
  "border-border bg-muted text-muted-foreground",
  "border-border bg-muted text-muted-foreground",
  "border-border bg-muted text-muted-foreground",
  "border-border bg-muted text-muted-foreground",
];

export default function AudienceSection() {
  const { t } = useSafeTranslation();

  const profiles = [
    {
      icon: GraduationCap,
      titleKey: "audience.profiles.selfEmployed.title",
      descKey: "audience.profiles.selfEmployed.desc",
    },
    {
      icon: BriefcaseBusiness,
      titleKey: "audience.profiles.informal.title",
      descKey: "audience.profiles.informal.desc",
    },
    {
      icon: History,
      titleKey: "audience.profiles.longCareer.title",
      descKey: "audience.profiles.longCareer.desc",
    },
    {
      icon: RefreshCcw,
      titleKey: "audience.profiles.returnToWork.title",
      descKey: "audience.profiles.returnToWork.desc",
    },
    {
      icon: GraduationCap,
      titleKey: "audience.profiles.firstJob.title",
      descKey: "audience.profiles.firstJob.desc",
    },
    {
      icon: ArrowRightLeft,
      titleKey: "audience.profiles.transition.title",
      descKey: "audience.profiles.transition.desc",
    },
  ];

  return (
    <section id="para-quem" className="py-20 md:py-28 bg-background">
      <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">Para quem é</h2>
        </div>

        <motion.div
          variants={containerVariants}
          initial={false}
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          <LandingCardsSlider ariaLabel="Perfis atendidos pelo Applin">
            {profiles.map((profile, index) => (
              <div key={index} className="px-1.5 py-1 md:px-2">
                <motion.div variants={itemVariants} whileHover={{ y: -4 }} className="flex h-full flex-col">
                  <Card className="min-h-[300px] flex-1 rounded-lg border-border bg-card p-6 shadow-sm transition-all duration-300 hover:shadow-md">
                    <div className={`mb-5 flex size-11 items-center justify-center rounded-xl border ${iconStyles[index]}`}>
                      <profile.icon className="size-5" />
                    </div>
                    <h3 className="text-lg font-bold tracking-tight text-foreground">{t(profile.titleKey)}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(profile.descKey)}</p>
                  </Card>
                </motion.div>
              </div>
            ))}
          </LandingCardsSlider>
        </motion.div>

        <p className="mt-12 text-center text-base font-semibold text-foreground md:text-lg">
          {t('audience.closingPhrase')}
        </p>

        <div className="mt-8 flex justify-center">
          <Button
            asChild
            variant="brand"
            size="lg"
            className="h-12 px-8 font-semibold"
          >
            <Link href="/servicos">
              {t('hero.cta')}
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
