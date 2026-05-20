"use client";
import {
  UserCheck,
  TrendingUp,
  Key,
  AlignLeft,
  Sparkles,
  MousePointerClick,
  ArrowRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
const improvements = [
  {
    icon: UserCheck,
    title: "Resumo profissional direcionado",
    description:
      "Conectamos sua trajetória diretamente ao que a vaga busca logo nas primeiras linhas.",
  },
  {
    icon: TrendingUp,
    title: "Experiências com mais impacto",
    description:
      "Reestruturamos seus tópicos para destacar resultados e conquistas em vez de apenas tarefas.",
  },
  {
    icon: Key,
    title: "Palavras-chave posicionadas",
    description:
      "Inserimos os termos técnicos e competências que os recrutadores usam na triagem.",
  },
  {
    icon: AlignLeft,
    title: "Relatório de Compatibilidade (ATS)",
    description:
      "Veja a nota de aderência do seu currículo aos requisitos e o que falta para chegar a 100%.",
  },
  {
    icon: Sparkles,
    title: "Adaptação por oportunidade",
    description:
      "Cada vaga é diferente. O Applin gera uma versão específica para cada candidatura.",
  },
  {
    icon: MousePointerClick,
    title: "Recomendações e Pontos Fortes",
    description:
      "Receba insights claros sobre os seus destaques e respostas prontas para falar nas entrevistas.",
  },
];
export default function ImprovementsSection() {
  return (
    <section id="melhorias" className="py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.05em] text-brand">
            BENEFÍCIOS PRINCIPAIS
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            O que o Applin melhora no seu currículo
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            O Applin não inventa experiências. Ele usa suas informações reais
            para criar uma versão mais clara, objetiva e direcionada para a
            vaga escolhida.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {improvements.map((feature, index) => (
            <Card
              key={index}
              className="h-full rounded-xl border-border bg-card p-6 shadow-sm hover:shadow-md transition-shadow"
            >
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
        <div className="mt-16 flex justify-center">
          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-12 px-8 text-base"
          >
            <Link
              href="/cadastro"
              className="flex items-center gap-2"
            >
              Gerar meu currículo grátis
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
