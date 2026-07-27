"use client";

import { Copy, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { AdminBlogPostRow } from "../../lib/blogAdminCatalog";
import type { BlogHealthResult } from "../../lib/blogHealth";
import type { SearchConsolePageMetric } from "../../lib/searchConsoleCsv";
import { BlogHealthBadge } from "./BlogHealthBadge";

interface BlogPostDetailsProps {
  row: AdminBlogPostRow | null;
  health?: BlogHealthResult;
  metric?: SearchConsolePageMetric;
  reportDate?: string;
  onClose: () => void;
}

function DetailItem({ label, value }: { label: string; value: string | number | undefined }) {
  const displayValue = value === undefined || value === "" ? "N/A" : value;

  return (
    <div className="rounded-lg border border-neutral-100 bg-neutral-50 p-3">
      <div className="text-[10px] font-bold uppercase text-neutral-400">{label}</div>
      <div className="mt-1 break-words text-sm font-semibold text-neutral-800">{displayValue}</div>
    </div>
  );
}

export function BlogPostDetails({ row, health, metric, reportDate, onClose }: BlogPostDetailsProps) {
  if (!row) return null;

  async function copy(value: string) {
    await navigator.clipboard.writeText(value);
  }

  return (
    <Dialog open={Boolean(row)} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[86vh] max-w-5xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{row.title}</DialogTitle>
          <DialogDescription>{row.locale} · {row.url}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap gap-2">
          {health && <BlogHealthBadge status={health.status} />}
          <Button type="button" variant="outline" size="sm" className="gap-2" onClick={() => window.open(row.url, "_blank")}>
            <ExternalLink className="h-3.5 w-3.5" />
            Abrir artigo
          </Button>
          <Button type="button" variant="outline" size="sm" className="gap-2" onClick={() => void copy(row.url)}>
            <Copy className="h-3.5 w-3.5" />
            Copiar URL
          </Button>
          {row.githubUrl && (
            <Button type="button" variant="outline" size="sm" className="gap-2" onClick={() => window.open(row.githubUrl, "_blank")}>
              <ExternalLink className="h-3.5 w-3.5" />
              Manifest GitHub
            </Button>
          )}
        </div>

        <section className="space-y-3">
          <h3 className="text-sm font-bold text-neutral-900">Editorial</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <DetailItem label="articleId" value={row.articleId} />
            <DetailItem label="Slug" value={row.slug} />
            <DetailItem label="Status" value={row.status} />
            <DetailItem label="Cluster" value={row.cluster} />
            <DetailItem label="Intenção" value={row.searchIntent} />
            <DetailItem label="Prioridade" value={row.priority} />
            <DetailItem label="Papel" value={row.contentRole} />
            <DetailItem label="Pilar" value={row.parentPillarId} />
            <DetailItem label="Mercado" value={row.targetMarket} />
            <DetailItem label="Keyword" value={row.primaryKeyword} />
            <DetailItem label="Destino" value={row.commercialTarget} />
            <DetailItem label="Manifest" value={row.manifestPath} />
          </div>
          <DetailItem label="Palavras secundárias" value={row.secondaryKeywords.join(", ")} />
          <DetailItem label="Traduções" value={row.translations.join(", ")} />
          <DetailItem label="Relacionados" value={row.relatedArticleIds.join(", ")} />
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-bold text-neutral-900">Saúde</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <DetailItem label="Fontes" value={row.sourceCount} />
            <DetailItem label="FAQ" value={row.faqCount} />
            <DetailItem label="Relações" value={row.relatedCount} />
            <DetailItem label="Revisado em" value={row.reviewedAt} />
            <DetailItem label="Conteúdo" value={row.hasContent ? "carregável" : "ausente"} />
          </div>
          {health && (
            <div className="grid gap-3 lg:grid-cols-2">
              <div className="rounded-lg border border-amber-100 bg-amber-50 p-4">
                <div className="text-xs font-bold uppercase text-amber-700">Avisos</div>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-amber-800">
                  {health.reasons.map((reason) => <li key={reason}>{reason}</li>)}
                </ul>
              </div>
              <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
                <div className="text-xs font-bold uppercase text-blue-700">Recomendações</div>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-blue-800">
                  {health.recommendations.map((recommendation) => <li key={recommendation}>{recommendation}</li>)}
                </ul>
              </div>
            </div>
          )}
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-bold text-neutral-900">Métricas</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <DetailItem label="Cliques" value={metric?.clicks} />
            <DetailItem label="Impressões" value={metric?.impressions} />
            <DetailItem label="CTR" value={metric ? `${(metric.ctr * 100).toFixed(2)}%` : undefined} />
            <DetailItem label="Posição média" value={metric ? metric.position.toFixed(1) : undefined} />
            <DetailItem label="Relatório" value={reportDate ? new Date(reportDate).toLocaleString("pt-BR") : undefined} />
          </div>
        </section>
      </DialogContent>
    </Dialog>
  );
}
