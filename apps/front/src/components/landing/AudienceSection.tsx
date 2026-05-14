"use client";

import { Card } from "@/components/ui/card";
import { GraduationCap, Rocket, ArrowRightLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { audienceContent } from "./config";
import type { AudienceCard } from "./config";

const profiles: AudienceCard[] = [
  {
    icon: GraduationCap,
    title: "Para estagiários",
    description:
      "Mostre projetos, cursos, habilidades e experiências acadêmicas de forma mais alinhada à vaga.",
  },
  {
    icon: Rocket,
    title: "Para primeiro emprego",
    description:
      "Organize experiências simples para comunicar potencial, responsabilidade e vontade de aprender.",
  },
  {
    icon: ArrowRightLeft,
    title: "Para transição de carreira",
    description:
      "Destaque habilidades transferíveis e adapte sua trajetória para a área desejada.",
  },
];

export default function AudienceSection() {
  return (
    <section id="para-quem" className="py-16 md:py-24 bg-elevated">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            {audienceContent.headline}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            {audienceContent.description}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {profiles.map((profile, index) => (
            <Card
              key={index}
              className="rounded-2xl border-border bg-card p-6 shadow-sm"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground">
                <profile.icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold tracking-tight text-foreground">
                {profile.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {profile.description}
              </p>
            </Card>
          ))}
        </div>

        <p className="mt-12 text-center text-base font-medium text-foreground md:text-lg">
          {audienceContent.closingPhrase}
        </p>

        <div className="mt-8 flex justify-center">
          <Button
            asChild
            variant="brand"
            size="lg"
            className="h-12 px-8 font-semibold"
          >
            <Link href="/cadastro">Adaptar meu currículo antes de aplicar</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
