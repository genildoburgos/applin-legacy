"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AdminBlogPostRow } from "../../lib/blogAdminCatalog";

export function BlogOverviewCards({ rows }: { rows: readonly AdminBlogPostRow[] }) {
  const articleIds = new Set(rows.map((row) => row.articleId));
  const published = rows.filter((row) => row.status === "published").length;
  const drafts = rows.filter((row) => row.status === "draft").length;
  const needsReview = rows.filter((row) => row.status === "published" && (!row.reviewedAt || row.sourceCount === 0 || !row.hasContent)).length;

  const cards = [
    { title: "Artigos", value: articleIds.size, helper: "articleIds únicos" },
    { title: "Publicados", value: published, helper: "traduções no ar" },
    { title: "Rascunhos", value: drafts, helper: "fora do sitemap" },
    { title: "Revisão", value: needsReview, helper: "fontes, conteúdo ou reviewedAt" },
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
