"use client";

import { Briefcase, ScanSearch, Timer } from "lucide-react";
import { Card } from "@/components/ui/card";
import { dorContent } from "./config";
import type { PainCard } from "./config";

const pains: PainCard[] = [
  {
    icon: Briefcase,
    title: "Cada vaga procura coisas diferentes",
    description:
      "Duas vagas com o mesmo cargo podem pedir ferramentas, habilidades e responsabilidades completamente diferentes.",
  },
  {
    icon: ScanSearch,
    title: "O ATS procura sinais de compatibilidade",
    description:
      "Sistemas de triagem podem analisar palavras-chave, estrutura e aderência entre seu currículo e a descrição da vaga.",
  },
  {
    icon: Timer,
    title: "O recrutador decide rápido",
    description:
      "Um currículo adaptado ajuda o recrutador a entender em poucos segundos por que você combina com aquela oportunidade.",
  },
];

export default function DorSection() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            {dorContent.headline}
          </h2>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground md:text-lg">
            {dorContent.description}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pains.map((pain, index) => (
            <Card
              key={index}
              className="rounded-2xl border-border bg-card p-6 shadow-sm"
            >
              <div className="mb-5 flex size-11 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground">
                <pain.icon className="size-5" />
              </div>
              <h3 className="text-lg font-semibold tracking-tight text-foreground">
                {pain.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {pain.description}
              </p>
            </Card>
          ))}
        </div>

        <p className="mt-12 text-center text-base font-medium text-foreground md:text-lg">
          {dorContent.closingPhrase}
        </p>

        <p className="mt-4 text-center text-sm font-semibold text-muted-foreground">
          Cada vaga pede um currículo específico.
        </p>
      </div>
    </section>
  );
}
