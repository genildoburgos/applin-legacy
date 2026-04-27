"use client";

import { Card } from "@/components/ui/card";

const objections = [
  {
    q: "E se a IA inventar coisas?",
    a: "O Applin trabalha apenas com os dados que você fornece. Ele reorganiza e otimiza a linguagem, mas você sempre tem a palavra final na revisão."
  },
  {
    q: "Meu currículo já está pronto. Por que adaptar?",
    a: "Currículos genéricos performam pior. Adaptar para cada vaga aumenta suas chances de ser notado tanto por sistemas quanto por humanos."
  },
  {
    q: "Eu consigo editar antes de baixar?",
    a: "Sim! Oferecemos um editor integrado para que você possa ajustar qualquer detalhe antes de gerar o PDF final."
  },
  {
    q: "Preciso preencher tudo manualmente?",
    a: "Não. Você pode subir seu PDF/DOCX atual ou colar o texto, e nossa IA faz o trabalho pesado de extração e reestruturação."
  },
  {
    q: "Isso garante entrevista?",
    a: "Nenhuma ferramenta garante entrevista, mas um currículo bem estruturado e alinhado à vaga certamente reduz as barreiras de entrada."
  },
  {
    q: "Posso criar currículos diferentes?",
    a: "Sim. A proposta do Applin é justamente permitir que você tenha versões otimizadas para cada oportunidade que desejar."
  }
];

export default function ObjectionsSection() {
  return (
    <section id="objecoes" className="border-t border-border py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            Dúvidas comuns
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Tudo o que você precisa saber
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {objections.map((item, index) => (
            <Card key={index} className="rounded-xl border-border bg-card p-6 shadow-sm">
              <h3 className="text-lg font-semibold tracking-tight text-foreground">
                {item.q}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {item.a}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
