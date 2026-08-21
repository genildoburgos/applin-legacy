"use client";
import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion, useMotionValue, useTransform, animate } from "framer-motion";
import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { useUtmParams } from "@/hooks/useUtmParams";
import { SafeTrans } from "@/components/common/SafeTrans";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";

function AnimatedScore({ value, from = 32 }: { value: number; from?: number }) {
  const count = useMotionValue(0);
  const text = useTransform(count, (latest) => `${Math.round(latest)}%`);
  // Red (0) -> Yellow (42) -> Emerald Green (84)
  const color = useTransform(count, [0, 42, 84], ["var(--color-score-low)", "var(--color-score-mid)", "var(--color-score-high)"]);

  useEffect(() => {
    const controls = animate(count, value, {
      duration: 2.5,
      ease: "easeOut",
      delay: 1.2,
    });
    return controls.stop;
  }, [value, count]);

  return (
    <div className="flex items-center gap-1.5">
      <span className="text-base font-bold text-score-low">
        {from}%
      </span>
      <span className="text-muted-foreground text-xs font-medium">â†’</span>
      <motion.span style={{ color }} className="text-lg font-bold leading-none">
        {text}
      </motion.span>
    </div>
  );
}

interface HeroSectionProps {
  variant: "A" | "B";
  landingVersion: string;
  title?: React.ReactNode | string;
  subtitle?: React.ReactNode;
  ctaHelper?: string;
  ctaLabel?: string;
  subCta?: string;
  secondaryLink?: { label: string; href: string };
}

export default function HeroSection({
  variant,
  landingVersion,
  title = "Adapte seu currÃ­culo para cada vaga.",
  subtitle = "Cole a vaga, envie seu currÃ­culo e receba uma versÃ£o com as experiÃªncias mais relevantes priorizadas, com score do robÃ´ do RH (ATS).",
  // ctaHelper = "Primeiro currÃ­culo grÃ¡tis. Pronto em minutos.",
  ctaLabel,
  subCta,
  secondaryLink
}: HeroSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const { buildCanvasUrl } = useUtmParams();
  const { t } = useSafeTranslation();

  const handlePrimaryCtaClick = () => {
    trackEvent("landing_cta_clicked", {
      click_location: "hero",
      heroVariant: variant,
      landingVersion,
    });
  };

  return (
    <section className="relative overflow-hidden pb-8 pt-6 md:pb-10 md:pt-4">
      {/* Background sutil */}
      <div className="pointer-events-none absolute inset-0 hero-grid opacity-[0.04]" />

      <div className="container relative mx-auto box-border max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-10">
          {/* Coluna esquerda â€” ConteÃºdo em texto */}
          <div className="text-center lg:text-left">
            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="mb-4 text-xs font-medium text-muted-foreground">
                <span>
                  {t('hero.badge')}{" "}
                </span>
              </div>

              <h1 className="mb-4 break-words text-4xl font-extrabold tracking-tighter text-foreground sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
                {title}
              </h1>
              <p className="mb-6 max-w-md text-base leading-relaxed text-foreground/70 sm:text-lg lg:max-w-lg mx-auto lg:mx-0 text-center lg:text-left">
                {subtitle}
              </p>

              <div className="flex flex-col items-center gap-3 sm:flex-row lg:justify-start sm:justify-center">
                <Button
                  asChild
                  size="lg"
                  className="h-10 px-4 text-xs sm:h-12 sm:px-6 sm:text-sm font-semibold hover:brightness-90 transition-all"
                >
                  <Link href={buildCanvasUrl()} onClick={handlePrimaryCtaClick}>
                    {ctaLabel || "Testar grÃ¡tis agora"}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                {secondaryLink ? (
                  <Link
                    href={secondaryLink.href}
                    onClick={() => {
                      if (secondaryLink.href === "#antes-depois") {
                        trackEvent("landing_cta_clicked", { click_location: "ver_exemplo", landingVersion });
                      }
                    }}
                    className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline transition-colors"
                  >
                    {secondaryLink.label}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <Link
                    href="#antes-depois"
                    onClick={() => trackEvent("landing_cta_clicked", { click_location: "ver_exemplo", landingVersion })}
                    className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline transition-colors"
                  >
                    {t('hero.seeBeforeAfter')}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>

              {subCta && (
                <p className="mt-3 text-xs text-muted-foreground/80">
                  {subCta}
                </p>
              )}

              {/* Microcopy de preÃ§o â€” remove ansiedade antes do clique */}
              <p className="mt-2 text-[11px] text-muted-foreground/55 text-center lg:text-left">
                {t('hero.priceMicrocopy', { price: MICRO_SAAS_PRICE_LABEL })}
              </p>

              {/* Prova social editorial baseada nos depoimentos publicados. */}
              <motion.div 
                initial={false}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mt-6 flex flex-col sm:flex-row items-center lg:items-start gap-4 lg:justify-start sm:justify-center"
              >
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2" aria-hidden="true">
                    <Image src="/testimonials/andre-f.jpg" alt="" width={32} height={32} className="inline-block h-8 w-8 rounded-full object-cover ring-2 ring-background" />
                    <Image src="/testimonials/prova-applin/Patricia-Paz-Professora-EducaÃ§Ã£o-Fisica.jpg" alt="" width={32} height={32} className="inline-block h-8 w-8 rounded-full object-cover ring-2 ring-background" />
                    <Image src="/testimonials/camila-r.webp" alt="" width={32} height={32} className="inline-block h-8 w-8 rounded-full object-cover ring-2 ring-background" />
                    <Image src="/testimonials/lucas-m.jpg" alt="" width={32} height={32} className="inline-block h-8 w-8 rounded-full object-cover ring-2 ring-background" />
                  </div>
                  <div className="flex flex-col items-center sm:items-start">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg key={star} className="h-3.5 w-3.5 text-amber-500 fill-amber-500" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <span className="text-xs font-medium text-muted-foreground mt-0.5 whitespace-nowrap">
                      {t('hero.socialProof')}
                    </span>
                  </div>
                </div>

                {/* Option B: Desktop Technology Divider & Label */}
                <div className="hidden sm:flex items-center gap-2 border-l border-border/85 pl-4 h-8 text-xs text-muted-foreground/80">
                  <span>
                    {t('hero.aiBehindScenes')}
                  </span>
                </div>

                {/* Option B: Mobile Technology Label */}
                <div className="flex sm:hidden items-center gap-1.5 mt-1 text-xs text-muted-foreground/75">
                  <span>
                    {t('hero.aiBehindScenes')}
                  </span>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Coluna direita â€” Visual de Produto */}
          {secondaryLink ? (
            <div className="relative w-full min-h-[380px] sm:min-h-[420px] flex items-start justify-center pt-1">
              {/* Aura */}
              <motion.div
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { scale: [1, 1.04, 1], opacity: [0.65, 0.85, 0.65] }
                }
                transition={
                  shouldReduceMotion
                    ? undefined
                    : { duration: 10, repeat: Infinity, ease: "easeInOut" }
                }
                className="absolute inset-0 w-[82%] h-[82%] m-auto bg-linear-to-tr from-mock-glow/25 to-transparent blur-[80px] rounded-full pointer-events-none"
              />

              <motion.div
                key="resume-mock"
                initial={false}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="relative z-10 w-[80%] max-w-[380px]"
              >
                <motion.div
                  animate={shouldReduceMotion ? undefined : { y: [-8, 8, -8] }}
                  transition={shouldReduceMotion ? undefined : { duration: 8, repeat: Infinity, ease: "easeInOut" }}
                  className="w-full aspect-[1/1.414] overflow-hidden rounded-sm border border-slate-300 dark:border-slate-600 bg-white shadow-[0_20px_40px_-12px_rgba(0,0,0,0.4)] dark:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.7)]"
                >
                    <div className="h-full w-full bg-white px-8 py-7 text-slate-900 font-serif">
                      {/* Header */}
                      <header className="text-center border-b border-slate-200 pb-3 mb-4">
                        <h3 className="text-[22px] leading-none font-bold tracking-[-0.04em] text-slate-900">
                          {t("mockResume.name")}
                        </h3>
                        <p className="mt-1 text-[12px] text-slate-700">
                          {t("mockResume.title")}
                        </p>
                        <p className="mt-2 text-[8px] text-slate-500">
                          {t("mockResume.contact")}
                        </p>
                      </header>

                      {/* Resumo */}
                      <section className="mb-4">
                        <h4 className="border-b border-slate-200 pb-1 text-[10px] font-bold uppercase tracking-[-0.02em] text-slate-900">
                          {t("mockResume.summaryTitle")}
                        </h4>
                        <p className="mt-2 text-[8.5px] leading-[1.45] text-justify text-slate-700">
                          <SafeTrans
                            i18nKey="mockResume.summaryText"
                            components={[
                              <mark key="0" className="bg-yellow-100 text-yellow-800 rounded-[2px] px-0.5 not-italic" />,
                              <mark key="1" className="bg-yellow-100 text-yellow-800 rounded-[2px] px-0.5 not-italic" />,
                              <mark key="2" className="bg-yellow-100 text-yellow-800 rounded-[2px] px-0.5 not-italic" />
                            ]}
                          />
                        </p>
                      </section>

                      {/* ExperiÃªncia */}
                      <section className="mb-4">
                        <h4 className="border-b border-slate-200 pb-1 text-[10px] font-bold uppercase tracking-[-0.02em] text-slate-900">
                          {t("mockResume.experienceTitle")}
                        </h4>
                        <div className="mt-2">
                          <div className="flex justify-between gap-3">
                            <strong className="text-[9px] text-slate-900">{t("mockResume.jobTitle")}</strong>
                            <span className="text-[8px] whitespace-nowrap text-slate-600">
                              {t("mockResume.jobPeriod")}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[8px] text-slate-500">
                            {t("mockResume.jobCompany")}
                          </p>
                          <ul className="mt-1.5 list-disc pl-4 text-[8.5px] leading-[1.45] space-y-1 text-slate-700">
                            <li>{t("mockResume.bullet1")}</li>
                            <li>{t("mockResume.bullet2")}</li>
                            <li>{t("mockResume.bullet3")}</li>
                          </ul>
                        </div>
                      </section>

                      {/* CompetÃªncias */}
                      <section>
                        <h4 className="border-b border-slate-200 pb-1 text-[10px] font-bold uppercase tracking-[-0.02em] text-slate-900">
                          {t("mockResume.skillsTitle")}
                        </h4>
                        <ul className="mt-2 grid grid-cols-2 gap-x-5 gap-y-1 list-disc pl-4 text-[8.5px] leading-[1.35] text-slate-700">
                          {(t("mockResume.skills", { returnObjects: true }) as string[] || []).map((skill, idx) => (
                            <li key={idx}>{skill}</li>
                          ))}
                        </ul>
                      </section>
                    </div>

                    {/* DegradÃª leve no final */}
                    <div className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-mock-panel-bg/20 to-transparent pointer-events-none" />

                    {/* Barra inferior */}
                    <div className="absolute bottom-0 left-0 w-full border-t border-slate-800 bg-mock-panel-bg/90 backdrop-blur-md px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-mock-glow/20">
                          <CheckCircle2 className="h-4 w-4 text-mock-glow" />
                        </div>
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-mock-glow">
                            {t("mockResume.adapted")}
                          </p>
                          <p className="text-xs font-medium leading-tight text-slate-200">
                            {t("mockResume.ready")}
                          </p>
                        </div>
                      </div>
                    </div>
                </motion.div>
              </motion.div>

              {/* Card persuasivo */}
              <motion.div 
                initial={false}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.8, ease: "easeOut" }}
                className="hidden sm:block absolute top-16 right-[-12px] lg:right-[-24px] z-20"
              >
                <motion.div
                  animate={shouldReduceMotion ? undefined : { y: [5, -5, 5] }}
                  transition={shouldReduceMotion ? undefined : { duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                  className="w-[180px] sm:w-[210px] rounded-lg border border-border bg-card/95 px-3.5 py-3 text-foreground shadow-2xl backdrop-blur-md"
                >
                <div className="mb-2 flex items-start gap-2">
                  <div className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-700">
                      {t('hero.jobAnalyzed')}
                    </p>
                    <p className="text-xs font-semibold leading-snug text-foreground">
                      {t('hero.compatibilityIncreased')}
                    </p>
                  </div>
                </div>
                <div className="space-y-1">
                  {([
                    { label: t('hero.keywordsIdentified'), icon: 'check' },
                    { label: t('hero.experiencesPrioritized') || "ExperiÃªncias mais relevantes priorizadas", icon: 'check' },
                    { label: t('hero.summaryAdjusted'), icon: 'check' },
                    { label: t('hero.readyToDownload'), icon: 'check' },
                    { label: t('hero.readyInMinutes'), icon: 'clock' },
                  ] as { label: string; icon: 'check' | 'clock' }[]).map((item, index) => (
                    <motion.div
                      key={index}
                      initial={false}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: 1.2 + index * 0.25, ease: "easeOut" }}
                      className={`flex items-center gap-1.5 text-[11px] ${
                        item.icon === 'clock'
                          ? 'text-amber-600 dark:text-amber-400 font-semibold'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {item.icon === 'clock'
                        ? <Clock className="h-3 w-3 shrink-0 text-amber-500" />
                        : <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-500" />
                      }
                      <span>{item.label}</span>
                    </motion.div>
                  ))}
                </div>
                </motion.div>
              </motion.div>

              {/* Badge de compatibilidade â€” visible on both slides */}
              <motion.div 
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5, ease: "easeOut" }}
                className="absolute bottom-16 left-4 z-20 hidden sm:block"
              >
                <motion.div
                  animate={shouldReduceMotion ? undefined : { y: [-4, 4, -4] }}
                  transition={shouldReduceMotion ? undefined : { duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="rounded-lg border border-border bg-card/95 px-3 py-2.5 shadow-lg backdrop-blur-md"
                >
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    {t('hero.atsScore')}
                  </p>
                  <AnimatedScore value={84} from={32} />
                </motion.div>
              </motion.div>
            </div>
          ) : (
            <motion.div
              initial={false}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="relative w-full max-h-[420px] sm:max-h-none aspect-4/5 md:aspect-square lg:aspect-4/5 flex items-start justify-center pt-1"
            >
              {/* Aura */}
              <motion.div
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { scale: [1, 1.04, 1], opacity: [0.65, 0.85, 0.65] }
                }
                transition={
                  shouldReduceMotion
                    ? undefined
                    : { duration: 10, repeat: Infinity, ease: "easeInOut" }
                }
                className="absolute inset-0 w-[82%] h-[82%] m-auto bg-linear-to-tr from-mock-glow/25 to-transparent blur-[80px] rounded-full pointer-events-none"
              />

              {/* CurrÃ­culo HTML */}
              <motion.div
                initial={false}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="relative z-10 w-[80%] max-w-[380px]"
              >
                <motion.div
                  animate={shouldReduceMotion ? undefined : { y: [-8, 8, -8] }}
                  transition={
                    shouldReduceMotion
                      ? undefined
                      : { duration: 8, repeat: Infinity, ease: "easeInOut" }
                  }
                  className="w-full aspect-[1/1.414] overflow-hidden rounded-sm border border-slate-300 dark:border-slate-600 bg-white shadow-[0_20px_40px_-12px_rgba(0,0,0,0.4)] dark:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.7)]"
                >
                  <div className="h-full w-full bg-white px-8 py-7 text-slate-900 font-serif">
                    {/* Header */}
                    <header className="text-center border-b border-slate-200 pb-3 mb-4">
                      <h3 className="text-[22px] leading-none font-bold tracking-[-0.04em] text-slate-900">
                        {t("mockResume.name")}
                      </h3>
                      <p className="mt-1 text-[12px] text-slate-700">
                        {t("mockResume.title")}
                      </p>
                      <p className="mt-2 text-[8px] text-slate-500">
                        {t("mockResume.contact")}
                      </p>
                    </header>

                    {/* Resumo */}
                    <section className="mb-4">
                      <h4 className="border-b border-slate-200 pb-1 text-[10px] font-bold uppercase tracking-[-0.02em] text-slate-900">
                        {t("mockResume.summaryTitle")}
                      </h4>
                      <p className="mt-2 text-[8.5px] leading-[1.45] text-justify text-slate-700">
                        <SafeTrans
                          i18nKey="mockResume.summaryText"
                          components={[
                            <mark key="0" className="bg-yellow-100 text-yellow-800 rounded-[2px] px-0.5 not-italic" />,
                            <mark key="1" className="bg-yellow-100 text-yellow-800 rounded-[2px] px-0.5 not-italic" />,
                            <mark key="2" className="bg-yellow-100 text-yellow-800 rounded-[2px] px-0.5 not-italic" />
                          ]}
                        />
                      </p>
                    </section>

                    {/* ExperiÃªncia */}
                    <section className="mb-4">
                      <h4 className="border-b border-slate-200 pb-1 text-[10px] font-bold uppercase tracking-[-0.02em] text-slate-900">
                        {t("mockResume.experienceTitle")}
                      </h4>
                      <div className="mt-2">
                        <div className="flex justify-between gap-3">
                          <strong className="text-[9px] text-slate-900">{t("mockResume.jobTitle")}</strong>
                          <span className="text-[8px] whitespace-nowrap text-slate-600">
                            {t("mockResume.jobPeriod")}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[8px] text-slate-500">
                          {t("mockResume.jobCompany")}
                        </p>
                        <ul className="mt-1.5 list-disc pl-4 text-[8.5px] leading-[1.45] space-y-1 text-slate-700">
                          <li>{t("mockResume.bullet1")}</li>
                          <li>{t("mockResume.bullet2")}</li>
                          <li>{t("mockResume.bullet3")}</li>
                        </ul>
                      </div>
                    </section>

                    {/* FormaÃ§Ã£o */}
                    <section className="mb-4">
                      <h4 className="border-b border-slate-200 pb-1 text-[10px] font-bold uppercase tracking-[-0.02em] text-slate-900">
                        {t("mockResume.educationTitle")}
                      </h4>
                      <div className="mt-2 flex justify-between gap-3">
                        <strong className="text-[9px] text-slate-900">{t("mockResume.educationDegree")}</strong>
                        <span className="text-[8px] whitespace-nowrap text-slate-600">
                          {t("mockResume.educationPeriod")}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[8px] text-slate-500">
                        {t("mockResume.educationInstitution")}
                      </p>
                    </section>

                    {/* CompetÃªncias */}
                    <section>
                      <h4 className="border-b border-slate-200 pb-1 text-[10px] font-bold uppercase tracking-[-0.02em] text-slate-900">
                        {t("mockResume.skillsTitle")}
                      </h4>
                      <ul className="mt-2 grid grid-cols-2 gap-x-5 gap-y-1 list-disc pl-4 text-[8.5px] leading-[1.35] text-slate-700">
                        {(t("mockResume.skills", { returnObjects: true }) as string[] || []).map((skill, idx) => (
                          <li key={idx}>{skill}</li>
                        ))}
                      </ul>
                    </section>
                  </div>

                  {/* DegradÃª leve no final */}
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-mock-panel-bg/20 to-transparent pointer-events-none" />

                  {/* Barra inferior */}
                  <div className="absolute bottom-0 left-0 w-full border-t border-slate-800 bg-mock-panel-bg/90 backdrop-blur-md px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-mock-glow/20">
                        <CheckCircle2 className="h-4 w-4 text-mock-glow" />
                      </div>
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-mock-glow">
                          {t("mockResume.adapted")}
                        </p>
                        <p className="text-xs font-medium leading-tight text-slate-200">
                          {t("mockResume.ready")}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>

              {/* Card persuasivo */}
              <motion.div 
                initial={false}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.8, ease: "easeOut" }}
                className="hidden sm:block absolute top-16 right-[-12px] lg:right-[-24px] z-20"
              >
                <motion.div
                  animate={shouldReduceMotion ? undefined : { y: [5, -5, 5] }}
                  transition={shouldReduceMotion ? undefined : { duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                  className="w-[180px] sm:w-[210px] rounded-lg border border-border bg-card/95 px-3.5 py-3 text-foreground shadow-2xl backdrop-blur-md"
                >
                <div className="mb-2 flex items-start gap-2">
                  <div className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-700">
                      {t('hero.jobAnalyzed')}
                    </p>
                    <p className="text-xs font-semibold leading-snug text-foreground">
                      {t('hero.compatibilityIncreased')}
                    </p>
                  </div>
                </div>
                <div className="space-y-1">
                  {([
                    { label: t('hero.keywordsIdentified'), icon: 'check' },
                    { label: t('hero.experiencesPrioritized') || "ExperiÃªncias mais relevantes priorizadas", icon: 'check' },
                    { label: t('hero.summaryAdjusted'), icon: 'check' },
                    { label: t('hero.readyToDownload'), icon: 'check' },
                    { label: t('hero.readyInMinutes'), icon: 'clock' },
                  ] as { label: string; icon: 'check' | 'clock' }[]).map((item, index) => (
                    <motion.div
                      key={index}
                      initial={false}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: 1.2 + index * 0.25, ease: "easeOut" }}
                      className={`flex items-center gap-1.5 text-[11px] ${
                        item.icon === 'clock'
                          ? 'text-amber-600 dark:text-amber-400 font-semibold'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {item.icon === 'clock'
                        ? <Clock className="h-3 w-3 shrink-0 text-amber-500" />
                        : <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-500" />
                      }
                      <span>{item.label}</span>
                    </motion.div>
                  ))}
                </div>
                </motion.div>
              </motion.div>

              {/* Badge de compatibilidade */}
              <motion.div 
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5, ease: "easeOut" }}
                className="absolute bottom-75 left-6 md:left-4 z-20 hidden sm:block"
              >
                <motion.div
                  animate={shouldReduceMotion ? undefined : { y: [-4, 4, -4] }}
                  transition={shouldReduceMotion ? undefined : { duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="rounded-lg border border-border bg-card/95 px-3 py-2.5 shadow-lg backdrop-blur-md"
                >
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    ATS Score
                  </p>
                  <p className="text-[8px] text-muted-foreground/60 mb-1">antes â†’ depois</p>
                  <AnimatedScore value={84} from={32} />
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
