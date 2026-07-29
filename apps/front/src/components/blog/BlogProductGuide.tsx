"use client";

import Link from "next/link";
import { CheckCircle2, ChevronRight } from "lucide-react";
import type { BlogLocale } from "@/lib/seo/blog";

interface BlogProductGuideProps {
  locale: BlogLocale;
  enabled: boolean;
}

const translations = {
  "pt-BR": {
    title: "Como otimizar seu currículo passo a passo no Applin",
    steps: [
      {
        title: "1. Envie seu arquivo",
        description: "Faça o upload do seu currículo atual em PDF, Word ou cole o texto livre.",
      },
      {
        title: "2. Adicione a vaga",
        description: "Cole o texto da descrição do cargo que você deseja concorrer.",
      },
      {
        title: "3. Otimize com IA",
        description: "Obtenha sua nota de compatibilidade ATS imediata e a nova versão otimizada.",
      },
    ],
    button: "Otimizar meu currículo agora",
  },
  "en-US": {
    title: "How to optimize your resume step-by-step on Applin",
    steps: [
      {
        title: "1. Upload your resume",
        description: "Upload your current PDF, Word document, or paste raw text.",
      },
      {
        title: "2. Add the job post",
        description: "Paste the description of the job you want to apply to.",
      },
      {
        title: "3. AI Optimization",
        description: "Get your immediate ATS alignment score and a new optimized version.",
      },
    ],
    button: "Optimize my resume now",
  },
  "es-ES": {
    title: "Cómo optimizar tu currículum paso a paso con Applin",
    steps: [
      {
        title: "1. Sube tu currículum",
        description: "Sube tu archivo actual en PDF, Word o pega el texto directamente.",
      },
      {
        title: "2. Añade la vacante",
        description: "Pega la descripción de la vacante a la que quieres postularte.",
      },
      {
        title: "3. Optimización con IA",
        description: "Obtén tu nota de compatibilidad ATS al instante y la nueva versión optimizada.",
      },
    ],
    button: "Optimizar mi currículum ahora",
  },
};

export default function BlogProductGuide({ locale, enabled }: BlogProductGuideProps) {
  if (!enabled) {
    return null;
  }

  const content = translations[locale] || translations["pt-BR"];

  return (
    <Link
      href="/canvas"
      className="group block my-10 rounded-2xl border border-border bg-muted/40 p-6 md:p-8 shadow-sm transition hover:shadow-md hover:border-primary/30 hover:scale-[1.01] active:scale-[0.99] duration-200"
    >
      <h3 className="text-xl font-bold text-foreground mb-6 group-hover:text-primary transition duration-200">
        {content.title}
      </h3>
      <div className="grid gap-6 md:grid-cols-3">
        {content.steps.map((step, index) => (
          <div key={index} className="space-y-2">
            <h4 className="flex items-center gap-2 font-semibold text-foreground text-base">
              <CheckCircle2 className="h-4.5 w-4.5 text-primary shrink-0" />
              <span>{step.title}</span>
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {step.description}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-8 border-t border-border/60 pt-6">
        <span
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary group-hover:underline underline-offset-4"
        >
          <span>{content.button}</span>
          <ChevronRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
