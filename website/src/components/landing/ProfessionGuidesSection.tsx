"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { getPublishedBlogPathByArticleId } from "@/lib/seo/blog";

const professionGuides = [
  ["electrician-resume", "electrician"],
  ["general-services-resume", "generalServices"],
  ["driver-resume", "driver"],
  ["administrative-assistant-resume", "administrativeAssistant"],
] as const;

export default function ProfessionGuidesSection() {
  const { t } = useSafeTranslation();

  return (
    <section id="guias-por-profissao" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground md:text-5xl">{t("professionGuides.title")}</h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">{t("professionGuides.description")}</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {professionGuides.map(([articleId, key]) => {
            const href = getPublishedBlogPathByArticleId(articleId, "pt-BR");
            return href ? (
              <Link key={articleId} href={href} className="group rounded-2xl border border-border/70 bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md">
                <span className="text-lg font-bold text-foreground">{t(`professionGuides.${key}`)}</span>
                <ArrowUpRight className="mt-8 size-5 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </Link>
            ) : null;
          })}
        </div>
        <Link href="/blog/curriculo-com-ia" className="mt-8 inline-flex font-semibold text-primary underline-offset-4 hover:underline">{t("professionGuides.allGuides")}</Link>
      </div>
    </section>
  );
}
