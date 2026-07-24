"use client";

import Link from "next/link";
import { ArrowRight, FileCheck, ShieldCheck } from "lucide-react";
import type { BlogCommercialTarget } from "@/lib/seo/blog";

interface BlogSidebarCtaProps {
  destination?: BlogCommercialTarget;
}

export default function BlogSidebarCta({ destination = "/canvas" }: BlogSidebarCtaProps) {
  return (
    <aside className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <FileCheck className="h-4 w-4" />
        </div>
        <span className="text-xs font-bold uppercase tracking-wider text-primary">Applin ATS</span>
      </div>

      <h3 className="mt-3 text-lg font-bold leading-snug text-foreground">
        Analise seu currículo contra requisitos de vagas reais
      </h3>

      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        Descubra se seu currículo possui pontuação suficiente para passar por filtros ATS de recrutamento.
      </p>

      <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
        <li className="flex items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
          <span>Score de compatibilidade com a vaga</span>
        </li>
        <li className="flex items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
          <span>Formatação recomendada sem erros</span>
        </li>
      </ul>

      <Link
        href={destination}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground transition hover:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span>Testar currículo agora</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </aside>
  );
}
