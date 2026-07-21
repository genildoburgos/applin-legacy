"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";

const guideKeys = [
  "curriculo-com-ia",
  "curriculo-ats-gupy",
  "curriculo-programador-junior",
  "curriculo-para-estagio",
  "curriculo-primeiro-emprego",
  "curriculo-transicao-de-carreira",
  "curriculo-em-ingles",
] as const;

type GuideKey = (typeof guideKeys)[number];
type GuideHref = `/${GuideKey}`;

type RelatedGuidesMap = Partial<Record<GuideHref, GuideHref[]>>;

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
  currentPath?: GuideHref | "/";
  title?: string;
  description?: string;
}

function hrefToKey(href: GuideHref): GuideKey {
  return href.slice(1) as GuideKey;
}

function getSelectedHrefs(currentPath: RelatedResumeGuidesProps["currentPath"]): GuideHref[] {
  if (currentPath === "/") {
    return guideKeys.map((k) => `/${k}` as GuideHref);
  }
  const related = currentPath ? relatedGuidesByPath[currentPath] : undefined;
  const hrefs = related ?? guideKeys.map((k) => `/${k}` as GuideHref);
  return hrefs.filter((href) => href !== currentPath);
}

export default function RelatedResumeGuides({ currentPath, title, description }: RelatedResumeGuidesProps) {
  const { t } = useSafeTranslation();
  const hrefs = getSelectedHrefs(currentPath);

  if (hrefs.length === 0) return null;

  const isHome = currentPath === "/";

  // Destaque colorido no título — padrão dos demais componentes da landing.
  // Quando title é passado como prop (string plana), renderiza sem destaque.
  const titlePrefix = title ?? t(isHome ? "relatedGuides.homeTitlePrefix" : "relatedGuides.titlePrefix");
  const titleHighlight = title ? null : t(isHome ? "relatedGuides.homeTitleHighlight" : "relatedGuides.titleHighlight");
  const resolvedDescription = description ?? t(isHome ? "relatedGuides.homeDescription" : "relatedGuides.description");

  // flex-wrap + justify-center centraliza cards órfãos na última linha automaticamente
  const gridClass =
    hrefs.length === 1
      ? "mt-8 flex flex-wrap justify-center gap-3 [&>*]:w-full [&>*]:max-w-sm"
      : hrefs.length === 2
      ? "mt-8 flex flex-wrap justify-center gap-3 [&>*]:w-full sm:[&>*]:w-[calc(50%-6px)] sm:[&>*]:max-w-none"
      : "mt-8 flex flex-wrap justify-center gap-3 [&>*]:w-full sm:[&>*]:w-[calc(50%-6px)] lg:[&>*]:w-[calc(33.333%-8px)]";

  return (
    <section
      aria-labelledby="related-resume-guides-title"
      className="bg-background py-16 md:py-20"
    >
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Cabeçalho — padrão landing: extrabold + destaque gradiente */}
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <h2
            id="related-resume-guides-title"
            className="text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl"
          >
            {titlePrefix}
            {titleHighlight && (
              <>
                {" "}
                <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">
                  {titleHighlight}
                </span>
              </>
            )}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            {resolvedDescription}
          </p>
        </div>

        <div className={gridClass}>
          {hrefs.map((href) => {
            const key = hrefToKey(href);
            return (
              <Link
                key={href}
                href={href}
                className="group flex min-h-32 flex-col justify-between rounded-lg border border-border/70 bg-card p-5 shadow-sm transition-colors hover:border-primary/45 hover:bg-muted/50"
              >
                <span className="flex items-start justify-between gap-4">
                  <span className="text-base font-semibold tracking-tight text-foreground">
                    {t(`relatedGuides.guides.${key}.label`)}
                  </span>
                  <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                </span>
                <span className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {t(`relatedGuides.guides.${key}.description`)}
                </span>
              </Link>
            );
          })}
        </div>

      </div>
    </section>
  );
}
