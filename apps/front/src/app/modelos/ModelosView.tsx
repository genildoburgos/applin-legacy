import Image from "next/image";
import Link from "next/link";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { TEMPLATE_REGISTRY } from "@/lib/template-registry";
import TemplatesFaqSection from "./TemplatesFaqSection";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";

const labels: Record<
  RouteUiLanguage,
  { title: string; subtitle: string; cta: string; altPrefix: string }
> = {
  pt: {
    title: "Modelos de currículo profissional",
    subtitle:
      "Cada modelo foi pensado para destacar suas experiências com clareza e profissionalismo. Escolha o que mais combina com seu perfil e a vaga que você quer.",
    cta: "Criar meu currículo com um desses modelos",
    altPrefix: "Modelo de currículo",
  },
  en: {
    title: "Professional Resume Templates",
    subtitle:
      "Every template is designed to highlight your experience with clarity and ATS readability. Pick the layout that best suits your target role.",
    cta: "Create my resume with one of these templates",
    altPrefix: "Resume template",
  },
  es: {
    title: "Plantillas de currículum profesional",
    subtitle:
      "Cada plantilla fue diseñada para destacar tus experiencias con claridad y formato optimizado para ATS. Elige la que mejor se adapte a tu objetivo.",
    cta: "Crear mi currículum con una de estas plantillas",
    altPrefix: "Plantilla de currículum",
  },
};

const templateCopy: Record<
  RouteUiLanguage,
  Record<string, { description: string; tags: string[] }>
> = {
  pt: {
    harvard: { description: "Clássico, elegante e tradicional", tags: ["clássico", "formal", "ATS"] },
    minimalist: { description: "Limpo, direto e ideal para ATS", tags: ["limpo", "ATS", "moderno"] },
    professional: { description: "Estruturado para perfis corporativos", tags: ["corporativo", "sidebar", "estruturado"] },
    linkedin: { description: "Visual moderno com destaque lateral", tags: ["moderno", "destaque", "visual"] },
    modern: { description: "Design atual com mais presença visual", tags: ["contemporâneo", "colorido", "visual"] },
  },
  en: {
    harvard: { description: "Classic, elegant and traditional", tags: ["classic", "formal", "ATS"] },
    minimalist: { description: "Clean, direct and ideal for ATS", tags: ["clean", "ATS", "modern"] },
    professional: { description: "Structured for corporate profiles", tags: ["corporate", "sidebar", "structured"] },
    linkedin: { description: "Modern look with side emphasis", tags: ["modern", "highlight", "visual"] },
    modern: { description: "Current design with stronger visual presence", tags: ["contemporary", "color", "visual"] },
  },
  es: {
    harvard: { description: "Clásico, elegante y tradicional", tags: ["clásico", "formal", "ATS"] },
    minimalist: { description: "Limpio, directo e ideal para ATS", tags: ["limpio", "ATS", "moderno"] },
    professional: { description: "Estructurado para perfiles corporativos", tags: ["corporativo", "sidebar", "estructurado"] },
    linkedin: { description: "Visual moderno con énfasis lateral", tags: ["moderno", "destacado", "visual"] },
    modern: { description: "Diseño actual con más presencia visual", tags: ["contemporáneo", "colorido", "visual"] },
  },
};

export default function ModelosView({ locale }: { locale: RouteUiLanguage }) {
  const content = labels[locale];

  return (
    <div className="min-h-screen bg-background font-sans">
      <RootHeader />
      <main className="container mx-auto max-w-6xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <h1 className="mb-4 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            {content.title}
          </h1>
          <p className="text-base text-muted-foreground md:text-lg">
            {content.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {TEMPLATE_REGISTRY.map((template) => {
            const localizedTemplate = templateCopy[locale][template.id] ?? {
              description: template.description,
              tags: template.tags ?? [],
            };

            return (
              <article
                key={template.id}
                className="overflow-hidden rounded-xl border border-border/70 bg-card transition-shadow hover:shadow-lg"
              >
                <div className="relative w-full bg-muted/30">
                  <Image
                    src={template.largePath}
                    alt={`${content.altPrefix} ${template.displayName}`}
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
                    {localizedTemplate.description}
                  </p>
                  {localizedTemplate.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {localizedTemplate.tags.map((tag) => (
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
            );
          })}
        </div>

        <div className="mt-12 flex justify-center">
          <Button asChild variant="brand" size="lg" className="h-12 px-10 text-base font-semibold">
            <Link href="/canvas">{content.cta}</Link>
          </Button>
        </div>

        <TemplatesFaqSection />
      </main>
      <Footer />
    </div>
  );
}
