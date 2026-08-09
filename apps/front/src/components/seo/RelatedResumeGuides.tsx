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

// Only the remaining canonical guide page
const guideKeys = ["curriculo-com-ia"] as const satisfies readonly InstitutionalRouteId[];

type GuideKey = (typeof guideKeys)[number];
type GuideHref = `/${GuideKey}`;

interface RelatedResumeGuidesProps {
  currentPath?: string;
  title?: string;
  description?: string;
}

function resolveLocale(pathname?: string): RouteUiLanguage {
  if (!pathname) return "pt";
  const found = findInstitutionalRouteByPath(pathname);
  if (found) return found.locale;
  if (pathname.startsWith("/en")) return "en";
  if (pathname.startsWith("/es")) return "es";
  return "pt";
}

function getSelectedHrefs(currentPath?: string): GuideHref[] {
  const normalizedPath = currentPath?.endsWith("/") && currentPath !== "/" ? currentPath.slice(0, -1) : currentPath;
  // Don't show the link if we're already on the curriculo-com-ia page (any locale)
  const found = normalizedPath ? findInstitutionalRouteByPath(normalizedPath) : null;
  if (found?.routeId === "curriculo-com-ia") return [];
  return guideKeys.map((k) => `/${k}` as GuideHref);
}

export default function RelatedResumeGuides({ currentPath, title, description }: RelatedResumeGuidesProps) {
  const { t: safeT, i18n } = useSafeTranslation();
  const locale = resolveLocale(currentPath);
  const t = (key: string) => i18n.getFixedT(locale)(key, { defaultValue: safeT(key) });
  const hrefs = getSelectedHrefs(currentPath);

  if (hrefs.length === 0) return null;

  const titlePrefix = title ?? t("relatedGuides.homeTitlePrefix");
  const titleHighlight = title ? null : t("relatedGuides.homeTitleHighlight");
  const resolvedDescription = description ?? t("relatedGuides.homeDescription");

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

        <div className="mt-8 flex flex-wrap justify-center gap-3 [&>*]:w-full [&>*]:max-w-sm">
          {hrefs.map((ptHref) => {
            const key = ptHref.slice(1) as GuideKey;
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
