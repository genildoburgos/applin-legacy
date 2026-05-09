"use client";
import { X, Check, Timer, Brain, FileEdit, Layout } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
export default function ManualVsApplinSection() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            Comparativo
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Fazendo sozinho vs. Com Applin
          </h2>
        </div>
        <div className="grid gap-8 md:grid-cols-2">
          <Card className="rounded-xl border-border bg-card p-8 shadow-sm">
            <h3 className="mb-8 text-xl font-semibold text-muted-foreground flex items-center gap-2">
              <X className="size-5 text-destructive" /> Adaptando manualmente
            </h3>
            <ul className="space-y-6">
              <li className="flex gap-4">
                <Timer className="size-5 shrink-0 text-muted-foreground/40" />
                <div>
                  <p className="font-medium text-foreground">
                    Horas de trabalho
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Lutar com o Word e reescrever cada parágrafo do zero.
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <Brain className="size-5 shrink-0 text-muted-foreground/40" />
                <div>
                  <p className="font-medium text-foreground">
                    Dúvida constante
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Não saber se as palavras-chave certas estão lá.
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <FileEdit className="size-5 shrink-0 text-muted-foreground/40" />
                <div>
                  <p className="font-medium text-foreground">
                    Erros de formatação
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Qualquer pequena mudança quebra todo o layout do arquivo.
                  </p>
                </div>
              </li>
            </ul>
          </Card>
          <Card className="rounded-xl border-brand/40 bg-brand/5 p-8 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-brand text-brand-foreground text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wider">
              Recomendado
            </div>
            <h3 className="mb-8 text-xl font-semibold text-brand flex items-center gap-2">
              <Check className="size-5" /> Com o Applin
            </h3>
            <ul className="space-y-6">
              <li className="flex gap-4">
                <Timer className="size-5 shrink-0 text-brand" />
                <div>
                  <p className="font-medium text-foreground">
                    Segundos para gerar
                  </p>
                  <p className="text-sm text-muted-foreground">
                    A IA faz a leitura e reestruturação pesada instantaneamente.
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <Brain className="size-5 shrink-0 text-brand" />
                <div>
                  <p className="font-medium text-foreground">
                    Foco estratégico
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Alinhamento técnico preciso com os requisitos da vaga.
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <Layout className="size-5 shrink-0 text-brand" />
                <div>
                  <p className="font-medium text-foreground">
                    Design impecável
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Modelos testados que nunca quebram, não importa o conteúdo.
                  </p>
                </div>
              </li>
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
            <Link href="/cadastro">
              Economizar tempo na próxima candidatura
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
