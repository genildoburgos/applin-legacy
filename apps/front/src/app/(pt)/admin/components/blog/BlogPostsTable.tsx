"use client";

import { useState } from "react";
import { SlidersHorizontal, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AdminBlogPostRow } from "../../lib/blogAdminCatalog";
import type { BlogHealthResult, BlogHealthStatus } from "../../lib/blogHealth";
import type { SearchConsolePageMetric } from "../../lib/searchConsoleCsv";
import { BlogHealthBadge } from "./BlogHealthBadge";

export interface BlogFilters {
  query: string;
  locale: string;
  status: string;
  cluster: string;
  priority: string;
  contentRole: string;
  targetMarket: string;
  health: string;
  publishedPeriod: string;
  metricPresence: "all" | "with" | "without";
}

interface BlogPostsTableProps {
  rows: readonly AdminBlogPostRow[];
  filters: BlogFilters;
  healthByKey: Record<string, BlogHealthResult>;
  metricsByUrl: Record<string, SearchConsolePageMetric>;
  onFiltersChange: (filters: BlogFilters) => void;
  onDetails: (row: AdminBlogPostRow) => void;
}

function uniqueValues(rows: readonly AdminBlogPostRow[], selector: (row: AdminBlogPostRow) => string): string[] {
  return Array.from(new Set(rows.map(selector))).sort((left, right) => left.localeCompare(right, "pt-BR"));
}

function formatMetric(metric: SearchConsolePageMetric | undefined, key: keyof SearchConsolePageMetric): string {
  if (!metric) return "-";
  if (key === "ctr") return `${(metric.ctr * 100).toFixed(2)}%`;
  if (key === "position") return metric.position.toFixed(1);
  return String(metric[key]);
}

function isInsidePeriod(row: AdminBlogPostRow, period: string): boolean {
  if (period === "all") return true;
  if (!row.publishedAt) return true;
  const days = Number(period);
  const published = new Date(`${row.publishedAt}T00:00:00.000Z`);
  if (!Number.isFinite(days) || Number.isNaN(published.getTime())) return true;
  return Date.now() - published.getTime() <= days * 86_400_000;
}

export function filterBlogRows(
  rows: readonly AdminBlogPostRow[],
  filters: BlogFilters,
  healthByKey: Record<string, BlogHealthResult>,
  metricsByUrl: Record<string, SearchConsolePageMetric>,
): AdminBlogPostRow[] {
  const query = filters.query.trim().toLowerCase();
  return rows.filter((row) => {
    const health = healthByKey[`${row.articleId}:${row.locale}`];
    const metric = metricsByUrl[row.url];
    const matchesQuery =
      !query ||
      row.title.toLowerCase().includes(query) ||
      row.slug.toLowerCase().includes(query) ||
      row.articleId.toLowerCase().includes(query) ||
      row.primaryKeyword.toLowerCase().includes(query) ||
      row.secondaryKeywords.some((keyword) => keyword.toLowerCase().includes(query));

    return (
      matchesQuery &&
      (filters.locale === "all" || row.locale === filters.locale) &&
      (filters.status === "all" || row.status === filters.status) &&
      (filters.cluster === "all" || row.cluster === filters.cluster) &&
      (filters.priority === "all" || row.priority === filters.priority) &&
      (filters.contentRole === "all" || row.contentRole === filters.contentRole) &&
      (filters.targetMarket === "all" || row.targetMarket === filters.targetMarket) &&
      (filters.health === "all" || health?.status === filters.health) &&
      (filters.metricPresence === "all" || (filters.metricPresence === "with" ? Boolean(metric) : !metric)) &&
      isInsidePeriod(row, filters.publishedPeriod)
    );
  });
}

export function BlogPostsTable({ rows, filters, healthByKey, metricsByUrl, onFiltersChange, onDetails }: BlogPostsTableProps) {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const filteredRows = filterBlogRows(rows, filters, healthByKey, metricsByUrl);

  function setFilter<K extends keyof BlogFilters>(key: K, value: BlogFilters[K]) {
    onFiltersChange({ ...filters, [key]: value });
  }

  const healthOptions: BlogHealthStatus[] = ["healthy", "opportunity", "needs-review", "draft", "unmeasured"];

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-neutral-200/80 bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
            <Input className="pl-9" placeholder="Buscar título, slug, articleId ou keyword" value={filters.query} onChange={(event) => setFilter("query", event.target.value)} />
          </label>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:w-auto">
            <Select value={filters.locale} onChange={(value) => setFilter("locale", value)} options={["all", ...uniqueValues(rows, (row) => row.locale)]} />
            <Select value={filters.status} onChange={(value) => setFilter("status", value)} options={["all", ...uniqueValues(rows, (row) => row.status)]} />
            <Select value={filters.health} onChange={(value) => setFilter("health", value)} options={["all", ...healthOptions]} />
            <Button type="button" variant="outline" className="gap-2" onClick={() => setShowAdvancedFilters((current) => !current)}>
              <SlidersHorizontal className="h-4 w-4" />
              Filtros
            </Button>
          </div>
        </div>
        {showAdvancedFilters && (
          <div className="mt-4 grid gap-3 border-t border-neutral-100 pt-4 sm:grid-cols-2 lg:grid-cols-6">
            <Select value={filters.cluster} onChange={(value) => setFilter("cluster", value)} options={["all", ...uniqueValues(rows, (row) => row.cluster)]} />
            <Select value={filters.priority} onChange={(value) => setFilter("priority", value)} options={["all", ...uniqueValues(rows, (row) => row.priority)]} />
            <Select value={filters.contentRole} onChange={(value) => setFilter("contentRole", value)} options={["all", ...uniqueValues(rows, (row) => row.contentRole)]} />
            <Select value={filters.targetMarket} onChange={(value) => setFilter("targetMarket", value)} options={["all", ...uniqueValues(rows, (row) => row.targetMarket)]} />
            <Select value={filters.publishedPeriod} onChange={(value) => setFilter("publishedPeriod", value)} options={["all", "30", "90", "180", "365"]} />
            <select value={filters.metricPresence} onChange={(event) => setFilter("metricPresence", event.target.value as BlogFilters["metricPresence"])} className="h-10 rounded-md border border-neutral-200 bg-white px-3 text-xs font-semibold text-neutral-700">
              <option value="all">Métricas: todos</option>
              <option value="with">Com métricas</option>
              <option value="without">Sem métricas</option>
            </select>
          </div>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-neutral-200/80 bg-white shadow-sm">
        <table className="w-full min-w-[920px] text-left text-xs text-neutral-600">
          <thead className="bg-neutral-50 text-[10px] uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Artigo</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Idioma</th>
              <th className="px-4 py-3">Cluster</th>
              <th className="px-4 py-3">Prioridade</th>
              <th className="px-4 py-3">Métricas</th>
              <th className="px-4 py-3">Saúde</th>
              <th className="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {filteredRows.map((row) => {
              const health = healthByKey[`${row.articleId}:${row.locale}`];
              const metric = metricsByUrl[row.url];
              return (
                <tr key={`${row.articleId}:${row.locale}`} className="hover:bg-neutral-50/60">
                  <td className="max-w-[280px] px-4 py-3">
                    <div className="truncate font-bold text-neutral-900">{row.title}</div>
                    <div className="truncate font-mono text-[11px] text-neutral-500">{row.url}</div>
                  </td>
                  <td className="px-4 py-3">{row.status}</td>
                  <td className="px-4 py-3 font-mono">{row.locale}</td>
                  <td className="px-4 py-3 font-mono text-[11px]">{row.cluster}</td>
                  <td className="px-4 py-3 font-bold">{row.priority}</td>
                  <td className="px-4 py-3">
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[11px]">
                      <span>Imp. {formatMetric(metric, "impressions")}</span>
                      <span>Cliq. {formatMetric(metric, "clicks")}</span>
                      <span>CTR {formatMetric(metric, "ctr")}</span>
                      <span>Pos. {formatMetric(metric, "position")}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">{health && <BlogHealthBadge status={health.status} />}</td>
                  <td className="px-4 py-3 text-right">
                    <Button type="button" variant="outline" size="sm" onClick={() => onDetails(row)}>Detalhes</Button>
                  </td>
                </tr>
              );
            })}
            {filteredRows.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-neutral-400">Nenhum artigo corresponde aos filtros.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Select({ value, options, onChange }: { value: string; options: readonly string[]; onChange: (value: string) => void }) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value)} className="h-10 min-w-0 rounded-md border border-neutral-200 bg-white px-3 text-xs font-semibold text-neutral-700">
      {options.map((option) => <option key={option} value={option}>{option === "all" ? "Todos" : option}</option>)}
    </select>
  );
}
