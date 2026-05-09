"use client";
import { Eye, ShieldCheck, Edit3, Layout } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
const proofPoints = [
  {
    icon: Eye,
    title: "Preview fiel antes de exportar",
    description:
      "Veja exatamente como seu currículo ficará antes de decidir baixar o arquivo final.",
  },
  {
    icon: ShieldCheck,
    title: "Privacidade e Segurança",
    description:
      "Seus dados são usados apenas para a geração do currículo e não são compartilhados com terceiros.",
  },
  {
    icon: Edit3,
    title: "Edição manual disponível",
    description:
      "A IA dá o ponto de partida, mas você tem controle total para ajustar qualquer detalhe.",
  },
  {
    icon: Layout,
    title: "Templates profissionais",
    description:
      "Modelos desenhados para serem limpos, legíveis e focados no que realmente importa.",
  },
];
export default function ProofOfValueSection() {
  return (
    <section id="prova-valor" className="py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            Por que confiar?
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Qualidade e transparência operacional
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            Focamos em entregar valor real através de ferramentas que colocam
            você no controle da sua candidatura.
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
            <Link href="/cadastro">Gerar e revisar antes de exportar</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
