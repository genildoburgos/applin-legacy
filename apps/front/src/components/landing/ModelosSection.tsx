"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const models = [
  {
    id: "minimalist",
    name: "Minimalist",
    image: "/modelos/minimalista_page-0001.jpg",
    description: "Visual limpo e objetivo para candidaturas rápidas.",
  },
  {
    id: "harvard",
    name: "Harvard",
    image: "/modelos/havard_page-0001.jpg",
    description: "Estrutura tradicional com foco em clareza profissional.",
  },
  {
    id: "professional",
    name: "Professional",
    image: "/modelos/profissional_page-0001.jpg",
    description: "Modelo equilibrado para destacar experiências e resultados.",
  },
  {
    id: "modern",
    name: "Modern",
    image: "/modelos/moderno_page-0001.jpg",
    description: "Aparência atual para perfis tech e criativos.",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    image: "/modelos/linkedin_page-0001.jpg",
    description: "Layout direto com ótima leitura para triagem.",
  },
];

const VISIBLE_COUNT = 3;

export default function ModelosSection() {
  const [startIndex, setStartIndex] = useState(0);

  const visibleModels = useMemo(() => {
    return Array.from({ length: VISIBLE_COUNT }).map((_, offset) => {
      const index = (startIndex + offset) % models.length;
      return models[index];
    });
  }, [startIndex]);

  const goPrev = () => {
    setStartIndex((prev) => (prev - 1 + models.length) % models.length);
  };

  const goNext = () => {
    setStartIndex((prev) => (prev + 1) % models.length);
  };

  return (
    <section id="modelos" className="py-16 text-foreground md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <h2 className="mb-4 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Escolha um modelo e baixe seu currículo em PDF
          </h2>
          <p className="text-base text-muted-foreground md:text-lg">
            Veja os modelos disponíveis e escolha o que melhor combina com sua
            experiência.
          </p>
        </div>

        <div className="relative mx-auto max-w-[1320px]">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={goPrev}
            aria-label="Modelo anterior"
            className="absolute top-1/2 left-0 z-20 hidden h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full md:inline-flex"
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={goNext}
            aria-label="Próximo modelo"
            className="absolute top-1/2 right-0 z-20 hidden h-14 w-14 translate-x-1/2 -translate-y-1/2 rounded-full md:inline-flex"
          >
            <ArrowRight className="h-6 w-6" />
          </Button>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleModels.map((model) => (
              <article
                key={`${model.id}-${startIndex}`}
                className="overflow-hidden rounded-xl border border-border/70 bg-card"
              >
                <div className="relative aspect-[4/5] w-full bg-muted/30">
                  <Image
                    src={model.image}
                    alt={`Modelo de currículo ${model.name}`}
                    fill
                    className="object-cover object-top"
                    quality={90}
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-base font-semibold text-foreground md:text-lg">
                    {model.name}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground md:text-base">
                    {model.description}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-center gap-3 md:hidden">
            <Button type="button" variant="outline" size="sm" onClick={goPrev}>
              <ArrowLeft className="mr-1 h-4 w-4" />
              Anterior
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={goNext}>
              Próximo
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="mt-8 flex justify-center gap-2">
          {models.map((model, index) => (
            <button
              key={model.id}
              type="button"
              onClick={() => setStartIndex(index)}
              aria-label={`Ir para ${model.name}`}
              className={`h-2.5 rounded-full transition-all ${
                index === startIndex
                  ? "w-6 bg-primary"
                  : "w-2.5 bg-border hover:bg-muted-foreground/50"
              }`}
            />
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <Button asChild variant="brand" size="lg" className="h-12 px-10 text-base font-semibold">
            <Link href="/cadastro">Ver modelos</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
