"use client";

import { Card } from "@/components/ui/card";
import { GraduationCap, Rocket, ArrowRightLeft } from "lucide-react";
import { useUtmParams } from '@/hooks/useUtmParams';
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { useMounted } from '@/hooks/useMounted';
import { useTranslation } from "react-i18next";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

export default function AudienceSection() {
  const { buildCanvasUrl } = useUtmParams();
  const { t } = useTranslation();
  const mounted = useMounted();

  const profiles = [
    {
      icon: GraduationCap,
      titleKey: "audience.profiles.students.title",
      descKey: "audience.profiles.students.desc",
    },
    {
      icon: Rocket,
      titleKey: "audience.profiles.firstJob.title",
      descKey: "audience.profiles.firstJob.desc",
    },
    {
      icon: ArrowRightLeft,
      titleKey: "audience.profiles.transition.title",
      descKey: "audience.profiles.transition.desc",
    },
  ];

  if (!mounted) return null;

  return (
    <section id="para-quem" className="py-20 md:py-28 bg-background">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
            {t('audience.headlinePrefix')}{' '}
            <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">
              {t('audience.headlineHighlight')}
            </span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            {t('audience.description')}
          </p>
        </div>

        <motion.div
          className="grid gap-6 md:grid-cols-3"
          variants={containerVariants}
          initial="hidden"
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
              <Card className="rounded-2xl border-border bg-card p-6 shadow-sm hover:shadow-md hover:border-indigo-500/20 transition-all duration-300 flex-1">
                <div className="mb-5 flex size-11 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-500 dark:text-indigo-400">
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
            <Link href={buildCanvasUrl()}>{t('hero.cta')}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
