"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import {
  findInstitutionalRouteByPath,
  INSTITUTIONAL_ROUTE_MAP,
  type InstitutionalRouteId,
} from "@/lib/seo/institutional-routes";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";

const guideKeys = [
  "curriculo-com-ia",
  "curriculo-ats-gupy",
  "curriculo-programador-junior",
  "curriculo-para-estagio",
  "curriculo-primeiro-emprego",
  "curriculo-transicao-de-carreira",
  "curriculo-em-ingles",
] as const satisfies readonly InstitutionalRouteId[];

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
  currentPath?: string;
  title?: string;
  description?: string;
}

function hrefToKey(href: GuideHref): GuideKey {
  return href.slice(1) as GuideKey;
}

function resolveCanonicalPtPath(pathname?: string): { canonicalPtPath: GuideHref | "/"; locale: RouteUiLanguage } {
  if (!pathname || pathname === "/") return { canonicalPtPath: "/", locale: "pt" };

  const found = findInstitutionalRouteByPath(pathname);
  if (found) {
    if (found.routeId === "home") return { canonicalPtPath: "/", locale: found.locale };
    const ptPath = INSTITUTIONAL_ROUTE_MAP[found.routeId].pt as GuideHref;
    return { canonicalPtPath: ptPath, locale: found.locale };
  }

  return { canonicalPtPath: pathname as GuideHref, locale: "pt" };
}

function getSelectedHrefs(canonicalPtPath: GuideHref | "/"): GuideHref[] {
  if (canonicalPtPath === "/") {
    return guideKeys.map((k) => `/${k}` as GuideHref);
  }
  const related = relatedGuidesByPath[canonicalPtPath];
  const hrefs = related ?? guideKeys.map((k) => `/${k}` as GuideHref);
  return hrefs.filter((href) => href !== canonicalPtPath);
}

export default function RelatedResumeGuides({ currentPath, title, description }: RelatedResumeGuidesProps) {
  const { t: safeT, i18n } = useSafeTranslation();
  const { canonicalPtPath, locale } = resolveCanonicalPtPath(currentPath);
  const t = (key: string) => i18n.getFixedT(locale)(key, { defaultValue: safeT(key) });
  const hrefs = getSelectedHrefs(canonicalPtPath);

  if (hrefs.length === 0) return null;

  const isHome = canonicalPtPath === "/";

  const titlePrefix = title ?? t(isHome ? "relatedGuides.homeTitlePrefix" : "relatedGuides.titlePrefix");
  const titleHighlight = title ? null : t(isHome ? "relatedGuides.homeTitleHighlight" : "relatedGuides.titleHighlight");
  const resolvedDescription = description ?? t(isHome ? "relatedGuides.homeDescription" : "relatedGuides.description");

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
          {hrefs.map((ptHref) => {
            const key = hrefToKey(ptHref);
            const localizedHref = INSTITUTIONAL_ROUTE_MAP[key][locale];

            return (
              <Link
                key={localizedHref}
                href={localizedHref}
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
