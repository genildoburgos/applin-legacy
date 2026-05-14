"use client";

import { Card } from "@/components/ui/card";
import { Target, KeyRound, Sparkles } from "lucide-react";

const tips = [
  {
    icon: Target,
    title: "Você parece mais alinhado à vaga",
    description:
      "Seu currículo passa a destacar experiências e habilidades conectadas à oportunidade.",
  },
  {
    icon: KeyRound,
    title: "Você mostra as palavras certas",
    description:
      "A Applin ajuda a identificar termos importantes da descrição da vaga.",
  },
  {
    icon: Sparkles,
    title: "Você aplica com mais confiança",
    description:
      "Em vez de enviar um currículo genérico, você envia uma versão feita para aquela candidatura.",
  },
];

export default function TipsSection() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Por que adaptar antes de aplicar?
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {tips.map((tip, index) => (
            <Card
              key={index}
              className="rounded-2xl border-border bg-card p-6 shadow-sm"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground">
                <tip.icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold tracking-tight text-foreground">
                {tip.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {tip.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
