import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const resumeGuides = [
  {
    href: "/curriculo-com-ia",
    label: "Currículo com IA",
    description: "Como adaptar seu currículo para cada vaga com inteligência artificial.",
  },
  {
    href: "/curriculo-ats-gupy",
    label: "Currículo para Gupy",
    description: "Estruture o currículo para passar melhor por filtros ATS da Gupy.",
  },
  {
    href: "/curriculo-programador-junior",
    label: "Currículo para programador júnior",
    description: "Mostre projetos, stack e potencial técnico para vagas de entrada.",
  },
  {
    href: "/curriculo-para-estagio",
    label: "Currículo para estágio",
    description: "Valorize cursos, projetos e habilidades mesmo sem experiência formal.",
  },
  {
    href: "/curriculo-primeiro-emprego",
    label: "Currículo para primeiro emprego",
    description: "Monte uma candidatura clara para jovem aprendiz e vagas iniciais.",
  },
  {
    href: "/curriculo-transicao-de-carreira",
    label: "Currículo para transição de carreira",
    description: "Reposicione experiências anteriores para uma nova área profissional.",
  },
  {
    href: "/curriculo-em-ingles",
    label: "Currículo em inglês",
    description: "Prepare seu CV para vagas remotas, multinacionais e processos globais.",
  },
] as const;

type ResumeGuideHref = (typeof resumeGuides)[number]["href"];

type RelatedGuidesMap = Partial<Record<ResumeGuideHref, ResumeGuideHref[]>>;

const relatedGuidesByPath: RelatedGuidesMap = {
  "/curriculo-com-ia": [
    "/curriculo-ats-gupy",
    "/curriculo-programador-junior",
    "/curriculo-para-estagio",
    "/curriculo-transicao-de-carreira",
    "/curriculo-em-ingles",
  ],
  "/curriculo-ats-gupy": [
    "/curriculo-com-ia",
    "/curriculo-primeiro-emprego",
    "/curriculo-programador-junior",
  ],
  "/curriculo-programador-junior": [
    "/curriculo-para-estagio",
    "/curriculo-com-ia",
    "/curriculo-ats-gupy",
  ],
  "/curriculo-para-estagio": [
    "/curriculo-primeiro-emprego",
    "/curriculo-com-ia",
    "/curriculo-em-ingles",
  ],
  "/curriculo-primeiro-emprego": [
    "/curriculo-para-estagio",
    "/curriculo-com-ia",
    "/curriculo-ats-gupy",
  ],
  "/curriculo-transicao-de-carreira": [
    "/curriculo-com-ia",
    "/curriculo-em-ingles",
    "/curriculo-ats-gupy",
    "/curriculo-programador-junior",
  ],
  "/curriculo-em-ingles": [
    "/curriculo-com-ia",
    "/curriculo-transicao-de-carreira",
    "/curriculo-programador-junior",
    "/curriculo-para-estagio",
  ],
};

interface RelatedResumeGuidesProps {
  currentPath?: ResumeGuideHref | "/";
  title?: string;
  description?: string;
}

function getGuidesForPath(currentPath: RelatedResumeGuidesProps["currentPath"]) {
  if (currentPath === "/") {
    return resumeGuides;
  }

  const relatedHrefs = currentPath ? relatedGuidesByPath[currentPath] : undefined;
  const selectedHrefs = relatedHrefs ?? resumeGuides.map((guide) => guide.href);

  return selectedHrefs
    .filter((href) => href !== currentPath)
    .map((href) => resumeGuides.find((guide) => guide.href === href))
    .filter((guide): guide is (typeof resumeGuides)[number] => Boolean(guide));
}

export default function RelatedResumeGuides({
  currentPath,
  title = "Guias relacionados para melhorar seu currículo",
  description = "Continue pelos guias orgânicos do Applin e veja como adaptar seu currículo para diferentes contextos de candidatura.",
}: RelatedResumeGuidesProps) {
  const guides = getGuidesForPath(currentPath);

  if (guides.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="related-resume-guides-title"
      className="border-y border-border/60 bg-surface/35 py-16 md:py-20"
    >
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h2
            id="related-resume-guides-title"
            className="text-2xl font-bold tracking-tight text-foreground md:text-3xl"
          >
            {title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
            {description}
          </p>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((guide) => (
            <Link
              key={guide.href}
              href={guide.href}
              className="group flex min-h-32 flex-col justify-between rounded-lg border border-border/70 bg-background/80 p-5 shadow-sm transition-colors hover:border-primary/45 hover:bg-surface"
            >
              <span className="flex items-start justify-between gap-4">
                <span className="text-base font-semibold tracking-tight text-foreground">
                  {guide.label}
                </span>
                <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
              </span>
              <span className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {guide.description}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
