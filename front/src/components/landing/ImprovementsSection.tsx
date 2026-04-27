"use client";

import { CheckCircle2, Layout, Target, Zap, MousePointer2, Settings, FileText } from "lucide-react";
import { Card } from "@/components/ui/card";

const improvements = [
  {
    icon: Target,
    title: "Resumo profissional direcionado",
    description: "Conectamos sua trajetória diretamente ao que a vaga busca logo nas primeiras linhas."
  },
  {
    icon: Zap,
    title: "Experiências com mais impacto",
    description: "Reestruturamos seus tópicos para destacar resultados e conquistas em vez de apenas tarefas."
  },
  {
    icon: Layout,
    title: "Palavras-chave posicionadas",
    description: "Inserimos os termos técnicos e competências que os recrutadores usam na triagem."
  },
  {
    icon: FileText,
    title: "Estrutura mais legível",
    description: "Organizamos a hierarquia de informações para uma leitura rápida e eficiente."
  },
  {
    icon: Settings,
    title: "Adaptação por oportunidade",
    description: "Cada vaga é diferente. O Applin gera uma versão específica para cada candidatura."
  },
  {
    icon: MousePointer2,
    title: "Controle antes de baixar",
    description: "Você revisa cada sugestão da IA e edita o que quiser antes de gerar o PDF final."
  }
];

export default function ImprovementsSection() {
  return (
    <section id="melhorias" className="border-t border-border py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            Resultados Reais
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            O que o Applin melhora no seu currículo
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            Não é apenas uma nova formatação. É uma reengenharia completa de conteúdo focada em conversão.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {improvements.map((feature, index) => (
            <Card key={index} className="h-full rounded-xl border-border bg-card p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="mb-5 flex size-11 items-center justify-center rounded-lg border border-border bg-muted/50 text-brand">
                <feature.icon className="size-5" />
              </div>
              <h3 className="text-lg font-semibold tracking-tight text-foreground">
                {feature.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
