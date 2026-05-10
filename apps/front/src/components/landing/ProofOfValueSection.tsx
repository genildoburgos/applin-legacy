"use client";
import { Eye, ShieldCheck, Edit3, Layout } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
const proofPoints = [
  {
    icon: Eye,
    title: "Prévia do currículo adaptado",
    description:
      "Visualize com clareza como seu currículo fica depois da adaptação para a vaga.",
  },
  {
    icon: Edit3,
    title: "Revisão e edição antes do envio",
    description:
      "A IA acelera o trabalho, mas você continua no controle de cada ajuste.",
  },
  {
    icon: Layout,
    title: "Pronto para baixar em PDF",
    description:
      "Finalize com um modelo profissional e exporte em PDF para candidatura.",
  },
  {
    icon: ShieldCheck,
    title: "Uso responsável de IA",
    description:
      "O Applin reorganiza suas informações reais, sem inventar experiências.",
  },
];
export default function ProofOfValueSection() {
  return (
    <section id="prova-valor" className="py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.05em] text-brand">
            RESULTADO NA PRÁTICA
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Veja como fica um currículo adaptado
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            O Applin transforma seu currículo atual em uma versão mais alinhada
            à vaga, pronta para revisar, editar e baixar.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {proofPoints.map((point, index) => (
            <Card
              key={index}
              className="rounded-xl border-border bg-card p-6 shadow-sm"
            >
              <div className="mb-5 flex size-11 items-center justify-center rounded-lg border border-border bg-muted text-brand">
                <point.icon className="size-5" />
              </div>
              <h3 className="text-lg font-semibold tracking-tight text-foreground">
                {point.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {point.description}
              </p>
            </Card>
          ))}
        </div>
        <div className="mt-12 flex justify-center">
          <Button
            asChild
            variant="brand"
            size="lg"
            className="h-12 px-8 font-semibold"
          >
            <Link href="/cadastro">Gerar meu currículo grátis</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
