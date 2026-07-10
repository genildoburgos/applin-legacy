"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { useUtmParams } from "@/hooks/useUtmParams";

interface HeroSectionProps {
  variant: "A" | "B";
  landingVersion: string;
  title?: string;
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
  ctaHelper = "Primeiro currículo grátis. Pronto em minutos.",
  ctaLabel,
  subCta,
  secondaryLink
}: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const { buildCanvasUrl } = useUtmParams();

  const handlePrimaryCtaClick = () => {
    trackEvent("clicou_cta_gratis", {
      click_location: "landing_hero",
      heroVariant: variant,
      landingVersion,
    });
  };

  // Auto-alternate between slides every 6 seconds (only for main LP with secondaryLink)
  useEffect(() => {
    if (!secondaryLink || shouldReduceMotion) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev === 0 ? 1 : 0));
    }, 6000);
    return () => clearInterval(interval);
  }, [secondaryLink, shouldReduceMotion]);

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
              <h1 className="mb-4 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-[3rem] lg:leading-[1.05]">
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
                      if (secondaryLink.href === "#demo-preview") {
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

              <p className="mt-4 text-sm text-muted-foreground">
                {ctaHelper}
              </p>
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

              <AnimatePresence mode="wait">
                {activeSlide === 0 ? (
                  <motion.div
                    key="resume-mock"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="relative z-10 w-[80%] max-w-[380px] aspect-[1/1.414] overflow-hidden rounded-sm border border-slate-300 dark:border-slate-600 bg-white shadow-[0_20px_40px_-12px_rgba(0,0,0,0.4)] dark:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.7)]"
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
                ) : (
                  <motion.div
                    key="candidate-card"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="relative z-10 w-[85%] max-w-[360px]"
                  >
                    {!imageError ? (
                      <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl">
                        <div className="relative w-full aspect-4/3 overflow-hidden">
                          <Image
                            src="/images/successful_candidate.jpg"
                            alt="Candidata de sucesso"
                            fill
                            className="object-cover"
                            priority
                            onError={() => setImageError(true)}
                          />
                        </div>
                        <div className="p-4 sm:p-5">
                          <p className="text-xs sm:text-sm font-medium leading-relaxed text-slate-700 dark:text-slate-300">
                            &ldquo;A Ana otimizou seu currículo para <strong>Assistente Administrativo</strong> e aumentou a Nota de Compatibilidade de <strong>41% para 84%</strong>.&rdquo;
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl text-center">
                        <p className="text-sm font-semibold text-amber-500 uppercase tracking-wider">
                          Sucesso na Otimização ATS
                        </p>
                        <p className="mt-3 text-xs sm:text-sm font-medium leading-relaxed text-slate-700 dark:text-slate-300">
                          &ldquo;A Ana otimizou seu currículo para <strong>Assistente Administrativo</strong> e aumentou a Nota de Compatibilidade de <strong>41% para 84%</strong>.&rdquo;
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Slide indicators */}
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveSlide(0)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${activeSlide === 0 ? "w-5 bg-brand" : "w-1.5 bg-muted-foreground/30"}`}
                  aria-label="Ver currículo"
                />
                <button
                  type="button"
                  onClick={() => setActiveSlide(1)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${activeSlide === 1 ? "w-5 bg-brand" : "w-1.5 bg-muted-foreground/30"}`}
                  aria-label="Ver depoimento"
                />
              </div>

              {/* Badge de compatibilidade — visible on both slides */}
              <div className="absolute bottom-16 left-4 z-20 hidden sm:block rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 px-3 py-2.5 shadow-lg backdrop-blur-md">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                  Compatibilidade com a vaga
                </p>
                <p className="text-lg font-bold text-emerald-600 leading-none mt-0.5">
                  84%
                </p>
              </div>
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
                animate={shouldReduceMotion ? undefined : { y: [-8, 8, -8] }}
                transition={
                  shouldReduceMotion
                    ? undefined
                    : { duration: 8, repeat: Infinity, ease: "easeInOut" }
                }
                className="relative z-10 w-[80%] max-w-[380px] aspect-[1/1.414] overflow-hidden rounded-sm border border-slate-300 dark:border-slate-600 bg-white shadow-[0_20px_40px_-12px_rgba(0,0,0,0.4)] dark:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.7)]"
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

              {/* Card persuasivo */}
              <div className="hidden sm:block absolute top-16 right-[-12px] lg:right-[-24px] z-20 w-[180px] sm:w-[210px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 px-3.5 py-3 text-slate-900 dark:text-slate-100 shadow-2xl backdrop-blur-md">
                <div className="mb-2 flex items-start gap-2">
                  <div className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-emerald-700">
                      Vaga analisada
                    </p>
                    <p className="text-xs font-semibold leading-snug text-slate-900 dark:text-slate-100">
                      Compatibilidade aumentada para esta oportunidade
                    </p>
                  </div>
                </div>
                <div className="space-y-1">
                  {[
                    "Palavras-chave da vaga identificadas",
                    "Experiências mais relevantes priorizadas",
                    "Resumo profissional ajustado",
                    "Pronto para revisar e baixar",
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-1.5 text-[11px] text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-500" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Badge de compatibilidade */}
              <div className="absolute bottom-75 left-6 md:left-4 z-20 hidden sm:block rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 px-3 py-2.5 shadow-lg backdrop-blur-md">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                  Compatibilidade com a vaga
                </p>
                <p className="text-lg font-bold text-emerald-600 leading-none mt-0.5">
                  84%
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
