"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import type { BlogLocale } from "@/lib/seo/blog";

interface BlogProductBannerProps {
  locale: BlogLocale;
  enabled: boolean;
}

const translations = {
  "pt-BR": {
    title: "Otimize seu currículo com Inteligência Artificial",
    description: "Adapte seu currículo para vagas reais e passe na triagem dos sistemas ATS. Descubra palavras-chave que faltam e melhore sua nota em minutos.",
    button: "Experimentar Applin Grátis",
  },
  "en-US": {
    title: "Optimize your resume with Artificial Intelligence",
    description: "Adapt your resume to real jobs and pass ATS screening. Find missing keywords and improve your resume score in minutes.",
    button: "Try Applin for Free",
  },
  "es-ES": {
    title: "Optimiza tu currículum con Inteligencia Artificial",
    description: "Adapta tu currículum a vacantes reales y supera los filtros ATS. Descubre las palabras clave que faltan y mejora tu puntuación en minutos.",
    button: "Probar Applin Gratis",
  },
};

export default function BlogProductBanner({ locale, enabled }: BlogProductBannerProps) {
  if (!enabled) {
    return null;
  }

  const content = translations[locale] || translations["pt-BR"];

  return (
    <div className="relative my-8 overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-background p-6 md:p-8 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI Resume Optimizer</span>
          </div>
          <h3 className="text-xl font-bold text-foreground leading-snug">
            {content.title}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {content.description}
          </p>
        </div>
        <div className="shrink-0">
          <Link
            href="/canvas"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow transition-colors hover:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            {content.button}
          </Link>
        </div>
      </div>
    </div>
  );
}
