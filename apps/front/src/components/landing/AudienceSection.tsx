"use client";

import { Card } from "@/components/ui/card";
import { GraduationCap, ArrowRightLeft, ArrowRight, BriefcaseBusiness, History, RefreshCcw } from "lucide-react";
import { useUtmParams } from '@/hooks/useUtmParams';
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { useSafeTranslation } from '@/hooks/useSafeTranslation';

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

const iconStyles = [
  "border-amber-500/20 bg-amber-500/10 text-amber-500 dark:text-amber-400",
  "border-primary/20 bg-primary/10 text-primary",
  "border-violet-500/20 bg-violet-500/10 text-violet-500 dark:text-violet-400",
  "border-sky-500/20 bg-sky-500/10 text-sky-500 dark:text-sky-400",
  "border-emerald-500/20 bg-emerald-500/10 text-emerald-500 dark:text-emerald-400",
  "border-rose-500/20 bg-rose-500/10 text-rose-500 dark:text-rose-400",
];

export default function AudienceSection() {
  const { buildCanvasUrl } = useUtmParams();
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
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">{t('audience.headline')}</h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            {t('audience.description')}
          </p>
        </div>

        <motion.div
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          variants={containerVariants}
          initial={false}
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          {profiles.map((profile, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{ y: -4 }}
              className="flex flex-col h-full"
            >
              <Card className="rounded-2xl border-border/80 bg-card/60 p-6 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-300 flex-1">
                <div className={`mb-5 flex size-11 items-center justify-center rounded-xl border ${iconStyles[index]}`}>
                  <profile.icon className="size-5" />
                </div>
                <h3 className="text-lg font-bold tracking-tight text-foreground">
                  {t(profile.titleKey)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {t(profile.descKey)}
                </p>
              </Card>
            </motion.div>
          ))}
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
            <Link href={buildCanvasUrl()}>
              {t('hero.cta')}
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
