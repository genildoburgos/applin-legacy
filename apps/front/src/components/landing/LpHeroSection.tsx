'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Shield, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { trackEvent } from '@/lib/analytics';
import { landingPagesRegistry } from '@/config/landingPages';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

interface LpHeroSectionProps {
  variant: string;
  canvasUrl: string;
}

export default function LpHeroSection({ variant, canvasUrl }: LpHeroSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const router = useRouter();
  
  const [emailInput, setEmailInput] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureError, setCaptureError] = useState('');
  
  // Fallback para 'google' se a variante não existir no registro
  const config = landingPagesRegistry[variant] || landingPagesRegistry.google;
  const content = config.hero;

  const handleCtaClick = () => {
    trackEvent('clicou_cta_lp_segmentada', {
      click_location: `lp_${variant}_hero`,
      position: 'hero',
    });
  };

  const handleCaptureSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput) return;
    
    setIsCapturing(true);
    setCaptureError('');
    
    try {
      await api.post('/leads/capture', { email: emailInput });
      trackEvent('lead_capture_success', { origin_page: `lp_${variant}` });
      router.push(`/lp/${variant}-obrigado`);
    } catch (err) {
      const axiosError = err as { response?: { data?: { message?: string } } };
      setCaptureError(axiosError?.response?.data?.message || 'Ocorreu um erro ao enviar. Tente novamente.');
      setIsCapturing(false);
    }
  };

  return (
    <section className="relative overflow-hidden pb-8 pt-6 md:pb-10 md:pt-4">
      {/* Background sutil */}
      <div className="pointer-events-none absolute inset-0 hero-grid opacity-[0.04]" />

      <div className="container relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-10">

          {/* Coluna esquerda — Texto */}
          <div className="text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* Badge */}
              <span className="mb-4 hidden sm:inline-flex items-center rounded-full border border-border bg-card px-4 py-1.5 text-sm font-semibold text-foreground shadow-sm">
                {content.badge}
              </span>

              {/* Headline */}
              <h1 className="mb-4 text-2xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-[3rem] lg:leading-[1.05]">
                {content.headline}
              </h1>

              {/* Subheadline */}
              <p className="mb-6 max-w-md text-base leading-relaxed text-foreground/70 sm:text-lg lg:max-w-lg mx-auto lg:mx-0">
                {content.subheadline}
              </p>

              {/* CTA / Lead Capture */}
              {config.isLeadCapture ? (
                <form onSubmit={handleCaptureSubmit} className="flex flex-col w-full max-w-sm gap-3 mx-auto lg:mx-0">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="email"
                      required
                      placeholder="Seu melhor e-mail"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="h-10 sm:h-12 flex-1 rounded-xl border border-input bg-background px-4 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    <Button
                      type="submit"
                      disabled={isCapturing}
                      size="lg"
                      className="h-10 sm:h-12 px-6 text-sm font-semibold hover:brightness-90 transition-all whitespace-nowrap"
                    >
                      {isCapturing ? 'Enviando...' : content.ctaLabel}
                    </Button>
                  </div>
                  {captureError && <p className="text-xs text-destructive text-left">{captureError}</p>}
                </form>
              ) : (
                <div className="flex flex-col items-center gap-3 sm:flex-row lg:justify-start sm:justify-center">
                  <Button
                    asChild
                    size="lg"
                    className="h-10 px-4 text-xs sm:h-12 sm:px-6 sm:text-sm font-semibold hover:brightness-90 transition-all"
                  >
                    <Link href={canvasUrl} onClick={handleCtaClick}>
                      {content.ctaLabel}
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <Link
                    href="#como-funciona"
                    className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline transition-colors"
                  >
                    Ver como funciona
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}

              {/* Trust line */}
              <p className="mt-4 text-sm text-muted-foreground">{content.trustLine}</p>

              {/* Bullets */}
              <div className="mt-6 flex flex-col items-center gap-2 sm:flex-row sm:gap-5 lg:justify-start sm:justify-center">
                {content.bullets.map((bullet) => (
                  <span
                    key={bullet}
                    className="flex items-center gap-1.5 text-xs font-medium text-foreground/65"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    {bullet}
                  </span>
                ))}
              </div>

              {/* Trust badges */}
              <div className="mt-5 flex items-center gap-4 lg:justify-start justify-center">
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Shield className="h-3.5 w-3.5 text-emerald-500" />
                  Garantia de 7 dias
                </span>
                <span className="h-4 w-px bg-border" aria-hidden />
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Zap className="h-3.5 w-3.5 text-amber-500" />
                  Resultado em minutos
                </span>
              </div>
            </motion.div>
          </div>

          {/* Coluna direita — Visual de Produto (idêntico ao HeroSection principal) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="relative w-full max-h-[420px] sm:max-h-none aspect-[4/5] md:aspect-square lg:aspect-[4/5] flex items-start justify-center pt-1"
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
                  : { duration: 10, repeat: Infinity, ease: 'easeInOut' }
              }
              className="absolute inset-0 w-[82%] h-[82%] m-auto bg-linear-to-tr from-[#EAB308]/25 to-transparent blur-[80px] rounded-full pointer-events-none"
            />

            {/* Currículo HTML Mockup */}
            <motion.div
              animate={shouldReduceMotion ? undefined : { y: [-8, 8, -8] }}
              transition={
                shouldReduceMotion
                  ? undefined
                  : { duration: 8, repeat: Infinity, ease: 'easeInOut' }
              }
              className="relative z-10 w-[80%] max-w-[380px] aspect-[1/1.414] overflow-hidden rounded-sm border border-slate-300 dark:border-slate-600 bg-white shadow-[0_20px_40px_-12px_rgba(0,0,0,0.4)] dark:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.7)]"
            >
              <div className="h-full w-full bg-white px-8 py-7 text-slate-900 font-serif">
                {/* Header */}
                <header className="text-center border-b border-slate-200 pb-3 mb-4">
                  <h3 className="text-[22px] leading-none font-bold tracking-[-0.04em] text-slate-900">
                    Ana Martins
                  </h3>
                  <p className="mt-1 text-[12px] text-slate-700">Assistente Administrativo</p>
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
                    Profissional com experiência em atendimento, organização de documentos e apoio
                    a rotinas administrativas. Perfil adaptado para vaga com foco em comunicação,
                    controle de processos e suporte a equipes.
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
                      <span className="text-[8px] whitespace-nowrap text-slate-600">2022 – Atual</span>
                    </div>
                    <p className="mt-0.5 text-[8px] text-slate-500">Empresa Exemplo · São Paulo</p>
                    <ul className="mt-1.5 list-disc pl-4 text-[8.5px] leading-[1.45] space-y-1 text-slate-700">
                      <li>Organizou documentos e informações internas, facilitando o acompanhamento das demandas da equipe.</li>
                      <li>Prestou suporte ao atendimento de clientes, mantendo clareza e agilidade na comunicação.</li>
                      <li>Apoiou o controle de planilhas, prazos e processos administrativos da área.</li>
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
                    <span className="text-[8px] whitespace-nowrap text-slate-600">2021 – 2025</span>
                  </div>
                  <p className="mt-0.5 text-[8px] text-slate-500">Universidade Exemplo</p>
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

              {/* Degradê no final */}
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

            {/* Card persuasivo — keywords */}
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
                  'Palavras-chave da vaga identificadas',
                  'Experiências mais relevantes priorizadas',
                  'Resumo profissional ajustado',
                  'Pronto para revisar e baixar',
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

            {/* Badge de compatibilidade — oculto em mobile para evitar sobreposição */}
            <div className="absolute bottom-[18rem] left-6 md:left-4 z-20 hidden sm:block rounded-lg border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 px-3 py-2.5 shadow-lg backdrop-blur-md">
              <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                Compatibilidade com a vaga
              </p>
              <p className="text-lg font-bold text-emerald-600 leading-none mt-0.5">84%</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
