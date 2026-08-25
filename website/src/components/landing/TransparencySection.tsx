"use client";
import { XCircle, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
const doesNotDo = [
  "Não cria experiências falsas ou mentirosas.",
  "Não garante contratação ou entrevista.",
  "Não substitui sua revisão final necessária.",
  "Não promete passar em 100% dos filtros ATS.",
];
const doesDo = [
  "Reorganiza suas informações reais.",
  "Melhora a clareza e estrutura técnica.",
  "Adapta a linguagem para a vaga desejada.",
  "Permite revisão total antes de exportar.",
];
export default function TransparencySection() {
  return (
    <section id="transparencia" className="py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.05em] text-brand">
            Transparência
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            O que o Applin faz (e o que não faz)
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            Acreditamos na honestidade tecnológica. IA é uma ferramenta de
            auxílio, não uma varinha mágica.
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-2">
          <Card className="rounded-xl border-border bg-card p-8 shadow-sm">
            <div className="mb-6 flex items-center gap-2 text-destructive">
              <XCircle className="size-5" />
              <h3 className="text-xl font-semibold tracking-tight">
                O que não fazemos
              </h3>
            </div>
            <ul className="space-y-4">
              {doesNotDo.map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <XCircle className="mt-1 size-4 shrink-0 opacity-20" />
                  <span className="text-sm md:text-base text-muted-foreground">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="rounded-xl border-brand/20 bg-brand/5 p-8 shadow-sm">
            <div className="mb-6 flex items-center gap-2 text-brand">
              <CheckCircle2 className="size-5" />
              <h3 className="text-xl font-semibold tracking-tight">
                O que fazemos
              </h3>
            </div>
            <ul className="space-y-4">
              {doesDo.map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-1 size-4 shrink-0 text-brand" />
                  <span className="text-sm md:text-base text-foreground">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <div className="mt-12 flex justify-center">
          <Button
            asChild
            variant="brand"
            size="lg"
            className="h-12 px-8 font-semibold"
          >
            <Link href="https://services.applin.com.br/servicos">Adaptar com controle antes de baixar</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
