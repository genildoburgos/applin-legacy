"use client";

import { Card } from "@/components/ui/card";

const profiles = [
  {
    title: "Em recolocação",
    description: "Atualize seu currículo antigo com as tendências atuais do mercado."
  },
  {
    title: "Transição de carreira",
    description: "Destaque suas competências transferíveis para sua nova área de atuação."
  },
  {
    title: "Múltiplas aplicações",
    description: "Gere versões específicas para cada vaga sem gastar horas reescrevendo."
  },
  {
    title: "Áreas estratégicas",
    description: "Ideal para Tecnologia, Marketing, Vendas, Operações e Negócios."
  },
  {
    title: "Início de carreira",
    description: "Valorize estágios e projetos acadêmicos com uma estrutura profissional."
  }
];

export default function AudienceSection() {
  return (
    <section id="para-quem" className="border-t border-border bg-muted/30 py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            Público-alvo
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Para quem é o Applin?
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            O Applin foi desenhado para profissionais que valorizam seu tempo e querem uma candidatura mais estratégica.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {profiles.map((profile, index) => (
            <Card key={index} className="rounded-xl border-border bg-card p-6 shadow-sm">
              <h3 className="text-lg font-semibold tracking-tight text-foreground">
                {profile.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {profile.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
