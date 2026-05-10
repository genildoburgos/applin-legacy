"use client";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";

interface HeroSectionProps {
  variant: "A" | "B";
  flowVariant: "A" | "B";
}

export default function HeroSection({ variant, flowVariant }: HeroSectionProps) {
  const headline =
    variant === "B"
      ? "Pare de enviar o mesmo currículo para todas as vagas."
      : "Crie um currículo adaptado para a vaga em minutos.";
  const ctaLabel = variant === "B" ? "Adaptar currículo grátis" : "Gerar meu currículo grátis";

  const handlePrimaryCtaClick = () => {
    trackEvent("clicou_cta_gratis", {
      source: "landing_hero",
      heroVariant: variant,
      flowVariant,
    });
  };

  return (
    <section className="relative overflow-hidden pb-20 pt-28 md:pb-28 md:pt-36">
      <div className="pointer-events-none absolute inset-0 hero-grid opacity-20" />
      <div className="container relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.08fr]">
          <div className="text-center lg:text-left">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/90 bg-surface/70 px-3 py-1 text-xs font-semibold text-muted-foreground backdrop-blur">
              <Sparkles size={15} className="text-primary" />
              <span>Beta gratuito por tempo limitado</span>
            </div>
            <h1 className="mb-6 text-4xl font-semibold tracking-tight text-foreground sm:text-6xl lg:text-7xl lg:leading-[1.02]">
              {headline}
            </h1>
            <p className="mb-10 max-w-xl text-base text-muted-foreground sm:text-lg md:text-xl lg:mx-0">
              Envie seu currículo atual, cole a descrição da vaga e receba uma
              versão moderna, editável e otimizada para ATS.
            </p>
            <div className="flex flex-col items-center gap-4 sm:flex-row lg:items-start">
              <Button
                asChild
                size="lg"
                className="h-12 px-6 text-sm font-semibold"
              >
                <Link href="/cadastro" onClick={handlePrimaryCtaClick}>
                  {ctaLabel}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <p className="pt-1 text-sm font-medium text-muted-foreground">
                1 currículo grátis por conta, válido por 7 dias
              </p>
            </div>
            <div className="mt-4">
              <Button asChild variant="outline" className="h-10 px-4 text-sm font-semibold">
                <Link href="#como-funciona">
                  Ver como funciona
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-2xl lg:max-w-none">
            <div className="bg-card border border-border shadow-sm relative rounded-[2rem] p-4 sm:p-6">
              <div className="mb-4 flex items-center justify-between rounded-xl border border-border/80 bg-elevated/45 px-4 py-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.05em] text-muted-foreground">
                    Pipeline
                  </p>
                  <p className="text-sm font-semibold text-foreground">
                    Vaga: Product Designer AI
                  </p>
                </div>
                <span className="rounded-full border border-primary/40 bg-primary/16 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">
                  Processando
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-surface/70 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.05em] text-muted-foreground">
                      Match ATS
                    </p>
                  </div>
                  <div>
                    <div className="flex items-baseline gap-1">
                      <p className="text-2xl font-semibold text-foreground">92</p>
                      <p className="text-xs font-medium text-muted-foreground">/100</p>
                    </div>
                    <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-border/50">
                      <div className="h-full w-[92%] rounded-full bg-primary" />
                    </div>
                  </div>
                </div>
                <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-surface/70 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-accent-cyan" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.05em] text-muted-foreground">
                      Palavras-chave
                    </p>
                  </div>
                  <div>
                    <p className="text-2xl font-semibold text-foreground">+14</p>
                    <p className="mt-1 text-xs font-medium text-muted-foreground">
                      Termos adequados
                    </p>
                  </div>
                </div>
                <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-surface/70 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.05em] text-muted-foreground">
                      Otimização
                    </p>
                  </div>
                  <div>
                    <p className="text-2xl font-semibold text-foreground">1.2s</p>
                    <p className="mt-1 text-xs font-medium text-muted-foreground">
                      Tempo de resposta
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-4 rounded-xl border border-border/80 bg-surface/76 p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                  Resumo adaptado
                </p>
                <p className="text-sm leading-relaxed text-text-primary/92">
                  Designer de produto com foco em experiências AI-native,
                  elevando ativação e retenção em fluxos complexos com decisões
                  orientadas por dados.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
