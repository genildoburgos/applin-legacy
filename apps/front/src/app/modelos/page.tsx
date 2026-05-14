import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { TEMPLATE_REGISTRY } from "@/lib/template-registry";
import TemplatesFaqSection from "./TemplatesFaqSection";

export const metadata: Metadata = {
  title: "Modelos de Currículo Profissional | Applin",
  description:
    "Explore nossos modelos profissionais de currículo. Escolha entre Harvard, Minimalist, Professional, LinkedIn e Modern — todos otimizados para ATS e recrutadores.",
};

export default function ModelosPage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <RootHeader />
      <main className="container mx-auto max-w-6xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <h1 className="mb-4 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Modelos de currículo profissional
          </h1>
          <p className="text-base text-muted-foreground md:text-lg">
            Cada modelo foi pensado para destacar suas experiências com clareza e
            profissionalismo. Escolha o que mais combina com seu perfil e a vaga
            que você quer.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {TEMPLATE_REGISTRY.map((template) => (
            <article
              key={template.id}
              className="overflow-hidden rounded-xl border border-border/70 bg-card transition-shadow hover:shadow-lg"
            >
              <div className="relative w-full bg-muted/30">
                <Image
                  src={template.largePath}
                  alt={`Modelo de currículo ${template.displayName}`}
                  width={800}
                  height={1131}
                  className="h-auto w-full"
                  quality={90}
                />
              </div>
              <div className="p-5">
                <h2 className="text-lg font-semibold text-foreground">
                  {template.displayName}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {template.description}
                </p>
                {template.tags && template.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {template.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <Button asChild variant="brand" size="lg" className="h-12 px-10 text-base font-semibold">
            <Link href="/cadastro">Criar meu currículo com um desses modelos</Link>
          </Button>
        </div>

        <TemplatesFaqSection />
      </main>
      <Footer />
    </div>
  );
}
