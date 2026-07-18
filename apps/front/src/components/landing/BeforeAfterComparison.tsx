"use client";
import { motion, useMotionValue, useTransform, animate, useInView } from "framer-motion";
import { useRef, useEffect } from "react";
import { useMounted } from '@/hooks/useMounted';
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useUtmParams } from '@/hooks/useUtmParams';
import { useTranslation } from "react-i18next";

const containerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      when: "beforeChildren",
      staggerChildren: 0.15,
    },
  },
};

const itemVariants: import("framer-motion").Variants = {
  hidden: { opacity: 0, x: 15 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

function AnimatedNumber({ value }: { value: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const count = useMotionValue(0);
  const rounded = useTransform(count, Math.round);

  useEffect(() => {
    if (isInView) {
      const controls = animate(count, value, { duration: 2, ease: "easeOut", delay: 0.3 });
      return controls.stop;
    }
  }, [isInView, value, count]);

  return <motion.span ref={ref}>{rounded}</motion.span>;
}

export default function BeforeAfterComparison() {
  const { buildCanvasUrl } = useUtmParams();
  const { t } = useTranslation();
  const mounted = useMounted();

  if (!mounted) return null;

  return (
    <section id="antes-depois" className="py-20 md:py-28 bg-background">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <h2 className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
            {t('beforeAfter.titlePrefix')}{' '}
            <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">{t('beforeAfter.titleHighlight')}</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            {t('beforeAfter.subtitle')}
          </p>
        </div>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="mx-auto mb-12 grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2"
        >
          <div className="relative h-full rounded-2xl border border-border bg-card p-8 text-left shadow-(--shadow-soft)">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div className="text-xs font-bold tracking-[0.05em] text-muted-foreground/70 uppercase">
                {t('beforeAfter.beforeLabel')}
              </div>
              <div className="text-4xl font-black tracking-tighter text-red-500/80 dark:text-red-400/80 leading-none shrink-0">
                <AnimatedNumber value={34} /><span className="text-2xl text-red-500/60 dark:text-red-400/60">%</span>
              </div>
            </div>
            <ul className="space-y-6">
              <motion.li variants={itemVariants} className="text-sm leading-relaxed text-foreground/80 md:text-base">
                &quot;{t('beforeAfter.beforeBullet1')}&quot;
              </motion.li>
              <motion.li variants={itemVariants} className="text-sm leading-relaxed text-foreground/80 md:text-base">
                &quot;{t('beforeAfter.beforeBullet2')}&quot;
              </motion.li>
              <motion.li variants={itemVariants} className="text-sm leading-relaxed text-foreground/80 md:text-base">
                &quot;{t('beforeAfter.beforeBullet3')}&quot;
              </motion.li>
            </ul>
          </div>
          <div className="relative h-full overflow-hidden rounded-2xl border border-primary/30 bg-card p-8 text-left">
            <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-accent-cyan/10 blur-xl" />
            <div className="relative z-10">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div className="text-xs font-bold tracking-[0.05em] text-primary uppercase">
                  {t('beforeAfter.afterLabel')}
                </div>
                <div className="text-4xl font-black tracking-tighter text-emerald-500/90 dark:text-emerald-400/90 leading-none shrink-0">
                  <AnimatedNumber value={89} /><span className="text-2xl text-emerald-500/70 dark:text-emerald-400/70">%</span>
                </div>
              </div>
              <ul className="space-y-6">
                <motion.li variants={itemVariants} className="text-sm font-semibold leading-relaxed text-foreground md:text-base">
                  &quot;{t('beforeAfter.afterBullet1')}&quot;
                </motion.li>
                <motion.li variants={itemVariants} className="text-sm font-semibold leading-relaxed text-foreground md:text-base">
                  &quot;{t('beforeAfter.afterBullet2')}&quot;
                </motion.li>
                <motion.li variants={itemVariants} className="text-sm font-semibold leading-relaxed text-foreground md:text-base">
                  &quot;{t('beforeAfter.afterBullet3')}&quot;
                </motion.li>
              </ul>
            </div>
          </div>
        </motion.div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm italic text-muted-foreground">
            <strong>{t('beforeAfter.footnotePrefix')}</strong>{t('beforeAfter.footnoteText')}
          </p>
        </div>
        <div className="mt-10 flex justify-center">
          <Button asChild variant="brand" size="lg" className="h-12 px-8 font-semibold">
            <Link href={buildCanvasUrl()}>{t('beforeAfter.cta')}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
