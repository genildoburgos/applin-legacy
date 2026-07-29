"use client";

import Link from "next/link";
import { FileDown, FileText } from "lucide-react";
import type { BlogLocale } from "@/lib/seo/blog";

interface BlogTemplateDownloadCtaProps {
  locale: BlogLocale;
  enabled: boolean;
}

const translations = {
  "pt-BR": {
    title: "Modelo de Currículo Profissional Otimizado para ATS",
    description: "Estrutura limpa em formato Word (.docx), testada com sucesso em triagens automáticas e revisada por recrutadores.",
    button: "Baixar Modelo (.docx)",
  },
  "en-US": {
    title: "ATS-Optimized Professional Resume Template",
    description: "Clean Word (.docx) structure, successfully tested in automated screeners and reviewed by recruiters.",
    button: "Download Template (.docx)",
  },
  "es-ES": {
    title: "Plantilla de Currículum Profesional Optimizada para ATS",
    description: "Estructura limpia en formato Word (.docx), probada con éxito en filtros automáticos y revisada por reclutadores.",
    button: "Descargar Plantilla (.docx)",
  },
};

export default function BlogTemplateDownloadCta({ locale, enabled }: BlogTemplateDownloadCtaProps) {
  if (!enabled) {
    return null;
  }

  const content = translations[locale] || translations["pt-BR"];

  return (
    <Link
      href="/lp/template-gratis"
      className="group block my-8 rounded-2xl border border-border bg-card p-6 shadow-sm transition hover:shadow-md hover:border-primary/30 hover:scale-[1.01] active:scale-[0.99] duration-200"
    >
      <div className="flex flex-col sm:flex-row items-start gap-5">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary/20 transition duration-200">
          <FileText className="h-7 w-7" />
        </div>
        <div className="space-y-3 flex-1">
          <h4 className="text-lg font-bold text-foreground leading-snug group-hover:text-primary transition duration-200">
            {content.title}
          </h4>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {content.description}
          </p>
          <div className="pt-2">
            <span
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition group-hover:bg-muted"
            >
              <FileDown className="h-4 w-4 text-primary" />
              <span>{content.button}</span>
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
