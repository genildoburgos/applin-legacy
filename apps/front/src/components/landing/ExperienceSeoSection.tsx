"use client";

import Link from "next/link";
import { BookOpen, BriefcaseBusiness, History, RefreshCcw } from "lucide-react";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { getPublishedBlogPathByArticleId } from "@/lib/seo/blog";

const guides = [
  { articleId: "informal-work-resume", icon: BriefcaseBusiness, titleKey: "informalTitle", bodyKey: "informalBody", linkKey: "informalLink" },
  { articleId: "self-employed-resume", icon: BookOpen, titleKey: "selfEmployedTitle", bodyKey: "selfEmployedBody", linkKey: "selfEmployedLink" },
  { articleId: "older-worker-resume", icon: History, titleKey: "longCareerTitle", bodyKey: "longCareerBody", linkKey: "longCareerLink" },
  { articleId: "long-experience-resume", icon: History, titleKey: "longCareerTitle", bodyKey: "longCareerBody", linkKey: "longCareerLink" },
  { articleId: "return-to-work-resume", icon: RefreshCcw, titleKey: "oldResumeTitle", bodyKey: "oldResumeBody", linkKey: "oldResumeLink" },
] as const;

export default function ExperienceSeoSection() {
  const { t } = useSafeTranslation();

  return (
    <section id="experiencia-real" className="bg-muted/20 py-20 md:py-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground md:text-5xl">{t("experienceSeo.title")}</h2>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground md:text-lg">{t("experienceSeo.intro")}</p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {guides.map(({ articleId, icon: Icon, titleKey, bodyKey, linkKey }) => {
            const href = getPublishedBlogPathByArticleId(articleId, "pt-BR");
            return (
              <article key={articleId} className="rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
                <Icon className="size-5 text-primary" aria-hidden="true" />
                <h3 className="mt-4 text-xl font-bold text-foreground">{t(`experienceSeo.${titleKey}`)}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t(`experienceSeo.${bodyKey}`)}</p>
                {href && <Link className="mt-4 inline-flex text-sm font-semibold text-primary underline-offset-4 hover:underline" href={href}>{t(`experienceSeo.${linkKey}`)}</Link>}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
