"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getAdminBlogCatalog } from "../lib/blogAdminCatalog";
import type { AdminBlogPostRow } from "../lib/blogAdminCatalog";
import { buildPrimaryKeywordCounts, evaluateBlogHealth } from "../lib/blogHealth";
import type { BlogHealthResult } from "../lib/blogHealth";
import type { BlogSearchConsoleSnapshot, SearchConsolePageMetric } from "../lib/searchConsoleCsv";
import { matchSearchConsoleMetrics } from "../lib/searchConsoleCsv";
import { BlogOverviewCards } from "./blog/BlogOverviewCards";
import { BlogPostDetails } from "./blog/BlogPostDetails";
import { BlogPostsTable } from "./blog/BlogPostsTable";
import type { BlogFilters } from "./blog/BlogPostsTable";
import { NewBlogArticleCommand } from "./blog/NewBlogArticleCommand";
import { SearchConsoleCsvImport } from "./blog/SearchConsoleCsvImport";

const SNAPSHOT_STORAGE_KEY = "applin_admin_blog_gsc_snapshot_v1";

const INITIAL_FILTERS: BlogFilters = {
  query: "",
  locale: "all",
  status: "all",
  cluster: "all",
  priority: "all",
  contentRole: "all",
  targetMarket: "all",
  health: "all",
  publishedPeriod: "all",
  metricPresence: "all",
};

function loadSnapshot(): BlogSearchConsoleSnapshot | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SNAPSHOT_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as BlogSearchConsoleSnapshot;
  } catch {
    return null;
  }
}

function persistSnapshot(snapshot: BlogSearchConsoleSnapshot) {
  window.localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(snapshot));
}

function buildMetricsByUrl(rows: readonly AdminBlogPostRow[], snapshot: BlogSearchConsoleSnapshot | null): Record<string, SearchConsolePageMetric> {
  if (!snapshot) return {};
  return matchSearchConsoleMetrics(rows.map((row) => row.url), snapshot.metrics).byUrl;
}

export function BlogSeoTab() {
  const [refreshTick, setRefreshTick] = useState(0);
  const [snapshot, setSnapshot] = useState<BlogSearchConsoleSnapshot | null>(() => loadSnapshot());
  const [filters, setFilters] = useState<BlogFilters>(INITIAL_FILTERS);
  const [selectedRow, setSelectedRow] = useState<AdminBlogPostRow | null>(null);

  const rows = useMemo(() => {
    void refreshTick;
    return getAdminBlogCatalog();
  }, [refreshTick]);

  const metricsByUrl = useMemo(() => buildMetricsByUrl(rows, snapshot), [rows, snapshot]);
  const keywordCounts = useMemo(() => buildPrimaryKeywordCounts(rows), [rows]);
  const healthByKey = useMemo(() => rows.reduce<Record<string, BlogHealthResult>>((acc, row) => {
    acc[`${row.articleId}:${row.locale}`] = evaluateBlogHealth(row, metricsByUrl[row.url], keywordCounts);
    return acc;
  }, {}), [keywordCounts, metricsByUrl, rows]);

  function handleImport(nextSnapshot: BlogSearchConsoleSnapshot) {
    const match = matchSearchConsoleMetrics(rows.map((row) => row.url), nextSnapshot.metrics);
    const storedSnapshot = { ...nextSnapshot, unmatchedUrls: match.unmatchedUrls };
    persistSnapshot(storedSnapshot);
    setSnapshot(storedSnapshot);
  }

  const selectedKey = selectedRow ? `${selectedRow.articleId}:${selectedRow.locale}` : "";
  const importedLabel = snapshot
    ? `${new Date(snapshot.importedAt).toLocaleString("pt-BR")} · ${snapshot.fileName}`
    : "Nenhum relatório importado";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 rounded-xl border border-neutral-200/80 bg-white p-5 shadow-sm xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h3 className="text-lg font-bold text-neutral-900">Monitoramento do Blog</h3>
          <p className="mt-1 text-sm text-neutral-500">Inventário editorial, saúde SEO e desempenho importado manualmente do Search Console.</p>
          <p className="mt-2 text-xs text-neutral-400">Última importação: {importedLabel}. Os dados importados ficam somente neste navegador.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button type="button" variant="outline" className="gap-2" onClick={() => setRefreshTick((current) => current + 1)}>
            <RefreshCw className="h-4 w-4" />
            Atualizar
          </Button>
          <SearchConsoleCsvImport knownUrls={rows.map((row) => row.url)} onImport={handleImport} />
          <NewBlogArticleCommand />
        </div>
      </div>

      {snapshot && snapshot.unmatchedUrls.length > 0 && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-4 text-sm text-amber-800">
            <strong>{snapshot.unmatchedUrls.length} URL(s) do CSV sem correspondência:</strong>{" "}
            <span className="font-mono text-xs">{snapshot.unmatchedUrls.slice(0, 8).join(", ")}</span>
            {snapshot.unmatchedUrls.length > 8 && " ..."}
          </CardContent>
        </Card>
      )}

      <BlogOverviewCards rows={rows} healthByKey={healthByKey} />
      <BlogPostsTable
        rows={rows}
        filters={filters}
        healthByKey={healthByKey}
        metricsByUrl={metricsByUrl}
        onFiltersChange={setFilters}
        onDetails={setSelectedRow}
      />
      <BlogPostDetails
        row={selectedRow}
        health={healthByKey[selectedKey]}
        metric={selectedRow ? metricsByUrl[selectedRow.url] : undefined}
        reportDate={snapshot?.importedAt}
        onClose={() => setSelectedRow(null)}
      />
    </div>
  );
}
