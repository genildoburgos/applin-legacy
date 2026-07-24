"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BlogCommercialTarget } from "@/lib/seo/blog";

interface BlogSidebarCtaProps {
  destination?: BlogCommercialTarget;
}

export default function BlogSidebarCta({ destination = "/canvas" }: BlogSidebarCtaProps) {
  return (
    <aside className="border-t border-border pt-5">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Applin ATS</p>
      <h3 className="mt-3 text-base font-semibold leading-6 text-foreground">
        Analise seu currículo contra requisitos de vagas reais
      </h3>
      <p className="mt-2 text-xs leading-6 text-muted-foreground">
        Descubra se seu currículo possui pontuação suficiente para passar por filtros ATS de recrutamento.
      </p>
      <Link
        href={destination}
        className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-primary underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span>Testar currículo agora</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </aside>
  );
}
