"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion, useMotionValue, useTransform, animate } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { useUtmParams } from "@/hooks/useUtmParams";
import { GeminiIcon } from "@/components/ui/gemini-icon";
import { useTranslation } from "react-i18next";

function AnimatedScore({ value }: { value: number }) {
  const count = useMotionValue(0);
  const text = useTransform(count, (latest) => `${Math.round(latest)}%`);
  // Red (0) -> Yellow (42) -> Emerald Green (84)
  const color = useTransform(count, [0, 42, 84], ["#ef4444", "#eab308", "#059669"]);

  useEffect(() => {
    const controls = animate(count, value, {
      duration: 2.5,
      ease: "easeOut",
      delay: 1.2,
    });
    return controls.stop;
  }, [value, count]);

  return <motion.span style={{ color }}>{text}</motion.span>;
}

interface HeroSectionProps {
  variant: "A" | "B";
  landingVersion: string;
  title?: React.ReactNode | string;
  subtitle?: string;
  ctaHelper?: string;
  ctaLabel?: string;
  subCta?: string;
  secondaryLink?: { label: string; href: string };
}

export default function HeroSection({
  variant,
  landingVersion,
  title = "Adapte seu currículo para cada vaga.",
  subtitle = "Cole a vaga, envie seu currículo e receba uma versão alinhada às palavras-chave, com score do robô do RH (ATS).",
  // ctaHelper = "Primeiro currículo grátis. Pronto em minutos.",
  ctaLabel,
  subCta,
  secondaryLink
}: HeroSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const { buildCanvasUrl } = useUtmParams();
  const { t } = useTranslation();

  const handlePrimaryCtaClick = () => {
    trackEvent("clicou_cta_gratis", {
      click_location: "landing_hero",
      heroVariant: variant,
      landingVersion,
    });
  };

  return (
    <section className="relative overflow-hidden pb-8 pt-6 md:pb-10 md:pt-4">
      {/* Background sutil */}
      <div className="pointer-events-none absolute inset-0 hero-grid opacity-[0.04]" />

      <div className="container relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-10">
          {/* Coluna esquerda — Conteúdo em texto */}
          <div className="text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* Option A: Discrete floating badge above H1 */}
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/80 bg-muted/30 px-3 py-1 text-xs font-medium text-muted-foreground transition-all hover:border-brand/30">
                <GeminiIcon className="size-3.5" />
                <span>
                  {t('hero.badge')}{" "}
                  <span className="bg-linear-to-r from-[#4285F4] via-[#9B72CB] to-[#D96AAE] bg-clip-text font-bold text-transparent">
                    Google Gemini™
                  </span>
                </span>
              </div>

              <h1 className="mb-4 text-4xl font-extrabold tracking-tighter text-foreground sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
                {title}
              </h1>
              <p className="mb-6 max-w-md text-base leading-relaxed text-foreground/70 sm:text-lg lg:max-w-lg">
                {subtitle}
              </p>

              <div className="flex flex-col items-center gap-3 sm:flex-row lg:justify-start sm:justify-center">
                <Button
                  asChild
                  size="lg"
                  className="h-10 px-4 text-xs sm:h-12 sm:px-6 sm:text-sm font-semibold hover:brightness-90 transition-all"
                >
                  <Link href={buildCanvasUrl()} onClick={handlePrimaryCtaClick}>
                    {ctaLabel || "Ver meu Score ATS grátis"}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                {secondaryLink ? (
                  <Link
                    href={secondaryLink.href}
                    onClick={() => {
                      if (secondaryLink.href === "#antes-depois") {
                        trackEvent("clicou_ver_exemplo", { landingVersion });
                      }
                    }}
                    className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline transition-colors"
                  >
                    {secondaryLink.label}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <Link
                    href="#como-funciona"
                    className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline transition-colors"
                  >
                    Ver como funciona
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>

              {subCta && (
                <p className="mt-3 text-xs text-muted-foreground/80">
                  {subCta}
                </p>
              )}

              {/* Trust Indicator - Avatars */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mt-6 flex flex-col sm:flex-row items-center lg:items-start gap-4 lg:justify-start sm:justify-center"
              >
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2">
                    <Image src="/images/candidate_avatar_female.jpg" alt="Usuário" width={32} height={32} className="inline-block h-8 w-8 rounded-full ring-2 ring-background object-cover" />
                    <Image src="/images/support_assistant.jpg" alt="Usuário" width={32} height={32} className="inline-block h-8 w-8 rounded-full ring-2 ring-background object-cover" />
                    <Image src="/images/successful_candidate.jpg" alt="Usuário" width={32} height={32} className="inline-block h-8 w-8 rounded-full ring-2 ring-background object-cover" />
                    <Image src="/images/hr_specialist_smiling.jpg" alt="Usuário" width={32} height={32} className="inline-block h-8 w-8 rounded-full ring-2 ring-background object-cover" />
                    <div className="flex h-8 w-8 items-center justify-center rounded-full ring-2 ring-background bg-muted text-[10px] font-medium text-muted-foreground">
                      +4k
                    </div>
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
                      <strong className="text-foreground">4.516+</strong> {t('hero.analyzedResumes')}
                    </span>
                  </div>
                </div>

                {/* Option B: Desktop Technology Divider & Label */}
                <div className="hidden sm:flex items-center gap-2 border-l border-border/85 pl-4 h-8 text-xs text-muted-foreground/80">
                  <GeminiIcon className="size-3.5 shrink-0" />
                  <span>
                    Powered by <strong className="text-foreground/90 font-semibold">Gemini™ AI</strong>
                  </span>
                </div>

                {/* Option B: Mobile Technology Label */}
                <div className="flex sm:hidden items-center gap-1.5 mt-1 text-xs text-muted-foreground/75">
                  <GeminiIcon className="size-3.5 shrink-0" />
                  <span>
                    Powered by <strong className="text-foreground/90 font-semibold">Gemini™ AI</strong>
                  </span>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Coluna direita — Visual de Produto */}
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
                className="absolute inset-0 w-[82%] h-[82%] m-auto bg-linear-to-tr from-[#EAB308]/25 to-transparent blur-[80px] rounded-full pointer-events-none"
              />

              <motion.div
                key="resume-mock"
                initial={{ opacity: 0, scale: 0.96 }}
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
                          Ana Martins
                        </h3>
                        <p className="mt-1 text-[12px] text-slate-700">
                          Assistente Administrativo
                        </p>
                        <p className="mt-2 text-[8px] text-slate-500">
                          São Paulo, SP | ana@email.com | linkedin.com/in/anamartins
                        </p>
                      </header>

                      {/* Resumo */}
                      <section className="mb-4">
                        <h4 className="border-b border-slate-200 pb-1 text-[10px] font-bold uppercase tracking-[-0.02em] text-slate-900">
                          Resumo Profissional
                        </h4>
                        <p className="mt-2 text-[8.5px] leading-[1.45] text-justify text-slate-700">
                          Profissional com experiência em atendimento, organização de
                          documentos e apoio a rotinas administrativas. Perfil adaptado
                          para vaga com foco em comunicação, controle de processos e
                          suporte a equipes.
                        </p>
                      </section>

                      {/* Experiência */}
                      <section className="mb-4">
                        <h4 className="border-b border-slate-200 pb-1 text-[10px] font-bold uppercase tracking-[-0.02em] text-slate-900">
                          Experiência
                        </h4>
                        <div className="mt-2">
                          <div className="flex justify-between gap-3">
                            <strong className="text-[9px] text-slate-900">Auxiliar Administrativo</strong>
                            <span className="text-[8px] whitespace-nowrap text-slate-600">
                              2022 – Atual
                            </span>
                          </div>
                          <p className="mt-0.5 text-[8px] text-slate-500">
                            Empresa Exemplo · São Paulo
                          </p>
                          <ul className="mt-1.5 list-disc pl-4 text-[8.5px] leading-[1.45] space-y-1 text-slate-700">
                            <li>
                              Organizou documentos e informações internas, facilitando o
                              acompanhamento das demandas da equipe.
                            </li>
                            <li>
                              Prestou suporte ao atendimento de clientes, mantendo clareza
                              e agilidade na comunicação.
                            </li>
                            <li>
                              Apoiou o controle de planilhas, prazos e processos
                              administrativos da área.
                            </li>
                          </ul>
                        </div>
                      </section>

                      {/* Competências */}
                      <section>
                        <h4 className="border-b border-slate-200 pb-1 text-[10px] font-bold uppercase tracking-[-0.02em] text-slate-900">
                          Competências
                        </h4>
                        <ul className="mt-2 grid grid-cols-2 gap-x-5 gap-y-1 list-disc pl-4 text-[8.5px] leading-[1.35] text-slate-700">
                          <li>Organização</li>
                          <li>Atendimento</li>
                          <li>Comunicação</li>
                          <li>Controle de prazos</li>
                          <li>Planilhas</li>
                          <li>Trabalho em equipe</li>
                        </ul>
                      </section>
                    </div>

                    {/* Degradê leve no final */}
                    <div className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-[#0A0F14]/20 to-transparent pointer-events-none" />

                    {/* Barra inferior */}
                    <div className="absolute bottom-0 left-0 w-full border-t border-slate-800 bg-[#0A0F14]/90 backdrop-blur-md px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-[#EAB308]/20">
                          <CheckCircle2 className="h-4 w-4 text-[#EAB308]" />
                        </div>
                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#EAB308]">
                            Currículo adaptado
                          </p>
                          <p className="text-xs font-medium leading-tight text-slate-200">
                            Pronto para revisar e enviar
                          </p>
                        </div>
                      </div>
                    </div>
                </motion.div>
              </motion.div>

              {/* Card persuasivo */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.8, ease: "easeOut" }}
                className="hidden sm:block absolute top-16 right-[-12px] lg:right-[-24px] z-20"
              >
                <motion.div
                  animate={shouldReduceMotion ? undefined : { y: [5, -5, 5] }}
                  transition={shouldReduceMotion ? undefined : { duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                  className="w-[180px] sm:w-[210px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 px-3.5 py-3 text-slate-900 dark:text-slate-100 shadow-2xl backdrop-blur-md"
                >
                <div className="mb-2 flex items-start gap-2">
                  <div className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-700">
                      {t('hero.jobAnalyzed')}
                    </p>
                    <p className="text-xs font-semibold leading-snug text-slate-900 dark:text-slate-100">
                      {t('hero.compatibilityIncreased')}
                    </p>
                  </div>
                </div>
                <div className="space-y-1">
                  {[
                    t('hero.keywordsIdentified'),
                    "Experiências mais relevantes priorizadas",
                    t('hero.summaryAdjusted'),
                    t('hero.readyToDownload'),
                  ].map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: 1.2 + index * 0.25, ease: "easeOut" }}
                      className="flex items-center gap-1.5 text-[11px] text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-500" />
                      <span>{item}</span>
                    </motion.div>
                  ))}
                </div>
                </motion.div>
              </motion.div>

              {/* Badge de compatibilidade — visible on both slides */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5, ease: "easeOut" }}
                className="absolute bottom-16 left-4 z-20 hidden sm:block"
              >
                <motion.div
                  animate={shouldReduceMotion ? undefined : { y: [-4, 4, -4] }}
                  transition={shouldReduceMotion ? undefined : { duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 px-3 py-2.5 shadow-lg backdrop-blur-md"
                >
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                    {t('hero.jobCompatibility')}
                  </p>
                  <p className="text-lg font-bold leading-none mt-0.5">
                    <AnimatedScore value={84} />
                  </p>
                </motion.div>
              </motion.div>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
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
                className="absolute inset-0 w-[82%] h-[82%] m-auto bg-linear-to-tr from-[#EAB308]/25 to-transparent blur-[80px] rounded-full pointer-events-none"
              />

              {/* Currículo HTML */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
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
                      Ana Martins
                    </h3>
                    <p className="mt-1 text-[12px] text-slate-700">
                      Assistente Administrativo
                    </p>
                    <p className="mt-2 text-[8px] text-slate-500">
                      São Paulo, SP | ana@email.com | linkedin.com/in/anamartins
                    </p>
                  </header>

                  {/* Resumo */}
                  <section className="mb-4">
                    <h4 className="border-b border-slate-200 pb-1 text-[10px] font-bold uppercase tracking-[-0.02em] text-slate-900">
                      Resumo Profissional
                    </h4>
                    <p className="mt-2 text-[8.5px] leading-[1.45] text-justify text-slate-700">
                      Profissional com experiência em atendimento, organização de
                      documentos e apoio a rotinas administrativas. Perfil adaptado
                      para vaga com foco em comunicação, controle de processos e
                      suporte a equipes.
                    </p>
                  </section>

                  {/* Experiência */}
                  <section className="mb-4">
                    <h4 className="border-b border-slate-200 pb-1 text-[10px] font-bold uppercase tracking-[-0.02em] text-slate-900">
                      Experiência
                    </h4>
                    <div className="mt-2">
                      <div className="flex justify-between gap-3">
                        <strong className="text-[9px] text-slate-900">Auxiliar Administrativo</strong>
                        <span className="text-[8px] whitespace-nowrap text-slate-600">
                          2022 – Atual
                        </span>
                      </div>
                      <p className="mt-0.5 text-[8px] text-slate-500">
                        Empresa Exemplo · São Paulo
                      </p>
                      <ul className="mt-1.5 list-disc pl-4 text-[8.5px] leading-[1.45] space-y-1 text-slate-700">
                        <li>
                          Organizou documentos e informações internas, facilitando o
                          acompanhamento das demandas da equipe.
                        </li>
                        <li>
                          Prestou suporte ao atendimento de clientes, mantendo clareza
                          e agilidade na comunicação.
                        </li>
                        <li>
                          Apoiou o controle de planilhas, prazos e processos
                          administrativos da área.
                        </li>
                      </ul>
                    </div>
                  </section>

                  {/* Formação */}
                  <section className="mb-4">
                    <h4 className="border-b border-slate-200 pb-1 text-[10px] font-bold uppercase tracking-[-0.02em] text-slate-900">
                      Formação
                    </h4>
                    <div className="mt-2 flex justify-between gap-3">
                      <strong className="text-[9px] text-slate-900">Administração</strong>
                      <span className="text-[8px] whitespace-nowrap text-slate-600">
                        2021 – 2025
                      </span>
                    </div>
                    <p className="mt-0.5 text-[8px] text-slate-500">
                      Universidade Exemplo
                    </p>
                  </section>

                  {/* Competências */}
                  <section>
                    <h4 className="border-b border-slate-200 pb-1 text-[10px] font-bold uppercase tracking-[-0.02em] text-slate-900">
                      Competências
                    </h4>
                    <ul className="mt-2 grid grid-cols-2 gap-x-5 gap-y-1 list-disc pl-4 text-[8.5px] leading-[1.35] text-slate-700">
                      <li>Organização</li>
                      <li>Atendimento</li>
                      <li>Comunicação</li>
                      <li>Controle de prazos</li>
                      <li>Planilhas</li>
                      <li>Trabalho em equipe</li>
                    </ul>
                  </section>
                </div>

                {/* Degradê leve no final */}
                <div className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-[#0A0F14]/20 to-transparent pointer-events-none" />

                {/* Barra inferior */}
                <div className="absolute bottom-0 left-0 w-full border-t border-slate-800 bg-[#0A0F14]/90 backdrop-blur-md px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-[#EAB308]/20">
                      <CheckCircle2 className="h-4 w-4 text-[#EAB308]" />
                    </div>
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#EAB308]">
                        Currículo adaptado
                      </p>
                      <p className="text-xs font-medium leading-tight text-slate-200">
                        Pronto para revisar e enviar
                      </p>
                    </div>
                  </div>
                </div>
                </motion.div>
              </motion.div>

              {/* Card persuasivo */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.8, ease: "easeOut" }}
                className="hidden sm:block absolute top-16 right-[-12px] lg:right-[-24px] z-20"
              >
                <motion.div
                  animate={shouldReduceMotion ? undefined : { y: [5, -5, 5] }}
                  transition={shouldReduceMotion ? undefined : { duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                  className="w-[180px] sm:w-[210px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 px-3.5 py-3 text-slate-900 dark:text-slate-100 shadow-2xl backdrop-blur-md"
                >
                <div className="mb-2 flex items-start gap-2">
                  <div className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-700">
                      {t('hero.jobAnalyzed')}
                    </p>
                    <p className="text-xs font-semibold leading-snug text-slate-900 dark:text-slate-100">
                      {t('hero.compatibilityIncreased')}
                    </p>
                  </div>
                </div>
                <div className="space-y-1">
                  {[
                    t('hero.keywordsIdentified'),
                    "Experiências mais relevantes priorizadas",
                    t('hero.summaryAdjusted'),
                    t('hero.readyToDownload'),
                  ].map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: 1.2 + index * 0.25, ease: "easeOut" }}
                      className="flex items-center gap-1.5 text-[11px] text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-500" />
                      <span>{item}</span>
                    </motion.div>
                  ))}
                </div>
                </motion.div>
              </motion.div>

              {/* Badge de compatibilidade */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5, ease: "easeOut" }}
                className="absolute bottom-75 left-6 md:left-4 z-20 hidden sm:block"
              >
                <motion.div
                  animate={shouldReduceMotion ? undefined : { y: [-4, 4, -4] }}
                  transition={shouldReduceMotion ? undefined : { duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 px-3 py-2.5 shadow-lg backdrop-blur-md"
                >
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                    {t('hero.jobCompatibility')}
                  </p>
                  <p className="text-lg font-bold leading-none mt-0.5">
                    <AnimatedScore value={84} />
                  </p>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
