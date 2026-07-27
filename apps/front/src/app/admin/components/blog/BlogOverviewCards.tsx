"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AdminBlogPostRow } from "../../lib/blogAdminCatalog";
import type { BlogHealthResult } from "../../lib/blogHealth";

export function BlogOverviewCards({
  rows,
  healthByKey,
}: {
  rows: readonly AdminBlogPostRow[];
  healthByKey: Record<string, BlogHealthResult>;
}) {
  const articleIds = new Set(rows.map((row) => row.articleId));
  const published = rows.filter((row) => row.status === "published").length;
  const drafts = rows.filter((row) => row.status === "draft").length;
  const needsReview = rows.filter((row) => healthByKey[`${row.articleId}:${row.locale}`]?.status === "needs-review").length;

  const cards = [
    { title: "Artigos", value: articleIds.size, helper: "articleIds únicos" },
    { title: "Publicados", value: published, helper: "traduções no ar" },
    { title: "Rascunhos", value: drafts, helper: "fora do sitemap" },
    { title: "Revisão", value: needsReview, helper: "mesmo motor da tabela" },
  ] as const;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title} className="border-neutral-200/80 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-[11px] font-bold uppercase text-neutral-500">{card.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-neutral-900">{card.value}</div>
            <p className="mt-1 text-[11px] text-neutral-500">{card.helper}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
