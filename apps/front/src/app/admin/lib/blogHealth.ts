import type { AdminBlogPostRow } from "./blogAdminCatalog";
import type { SearchConsolePageMetric } from "./searchConsoleCsv";

export type BlogHealthStatus = "healthy" | "opportunity" | "needs-review" | "draft" | "unmeasured";

export interface BlogHealthResult {
  status: BlogHealthStatus;
  score: number;
  reasons: string[];
  recommendations: string[];
}

export interface BlogDecisionLists {
  optimizeNow: AdminBlogPostRow[];
  reviewContent: AdminBlogPostRow[];
  observe: AdminBlogPostRow[];
}

export const BLOG_SEO_THRESHOLDS = {
  minImpressionsForCtrReview: 20,
  lowCtrThreshold: 0.01,
  quickWinPositionStart: 8,
  quickWinPositionEnd: 30,
  staleAfterDays: 90,
} as const;

function isQuickWinCandidate(row: AdminBlogPostRow, metric: SearchConsolePageMetric | undefined): boolean {
  return Boolean(
    row.status === "published" &&
      metric &&
      metric.impressions >= BLOG_SEO_THRESHOLDS.minImpressionsForCtrReview &&
      metric.position >= BLOG_SEO_THRESHOLDS.quickWinPositionStart &&
      metric.position <= BLOG_SEO_THRESHOLDS.quickWinPositionEnd,
  );
}

function daysSince(date: string | undefined, now: Date): number | undefined {
  if (!date) return undefined;
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return Math.floor((now.getTime() - parsed.getTime()) / 86_400_000);
}

export function buildPrimaryKeywordCounts(rows: readonly AdminBlogPostRow[]): Record<string, number> {
  return rows.reduce<Record<string, number>>((acc, row) => {
    const key = `${row.locale}:${row.primaryKeyword.trim().toLowerCase()}`;
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});
}

export function evaluateBlogHealth(
  row: AdminBlogPostRow,
  metric: SearchConsolePageMetric | undefined,
  keywordCounts: Record<string, number>,
  now: Date = new Date(),
): BlogHealthResult {
  if (row.status === "draft") {
    return {
      status: "draft",
      score: 25,
      reasons: ["Artigo em rascunho."],
      recommendations: ["Concluir revisão editorial antes de publicar."],
    };
  }

  const reasons: string[] = [];
  const recommendations: string[] = [];
  let score = 100;
  const reviewedAge = daysSince(row.reviewedAt, now);
  const publishedAge = daysSince(row.publishedAt, now) ?? 0;
  const keywordKey = `${row.locale}:${row.primaryKeyword.trim().toLowerCase()}`;

  if (row.sourceCount === 0) {
    score -= 18;
    reasons.push("Publicado sem fontes.");
    recommendations.push("Adicionar fontes verificáveis ao manifest.");
  }
  if (row.relatedCount === 0) {
    score -= 12;
    reasons.push("Sem artigos relacionados.");
    recommendations.push("Relacionar o artigo a conteúdos do mesmo cluster.");
  }
  if (row.contentRole === "satellite" && !row.parentPillarId) {
    score -= 18;
    reasons.push("Satélite sem pilar.");
    recommendations.push("Definir parentPillarId para sustentar o cluster.");
  }
  if (!row.reviewedAt) {
    score -= 14;
    reasons.push("Sem data de revisão.");
    recommendations.push("Registrar reviewedAt após revisão humana.");
  } else if (reviewedAge !== undefined && reviewedAge > BLOG_SEO_THRESHOLDS.staleAfterDays) {
    score -= 10;
    reasons.push("Revisão antiga.");
    recommendations.push("Revisar atualidade, fontes e intenção de busca.");
  }
  if (!row.hasContent) {
    score -= 30;
    reasons.push("Sem conteúdo carregável.");
    recommendations.push("Adicionar contentLoader antes de publicar.");
  }
  if ((keywordCounts[keywordKey] ?? 0) > 1) {
    score -= 14;
    reasons.push("Palavra-chave principal repetida neste idioma.");
    recommendations.push("Avaliar canibalização e diferenciar intenção/canonical.");
  }
  if (row.priority === "A" && (!row.reviewedAt || (reviewedAge !== undefined && reviewedAge > 45))) {
    score -= 10;
    reasons.push("Prioridade A sem revisão recente.");
    recommendations.push("Priorizar revisão editorial deste artigo.");
  }
  if (row.faqCount === 0 && row.searchIntent === "informational") {
    score -= 6;
    reasons.push("Informacional sem FAQ.");
    recommendations.push("Adicionar FAQ visível se houver perguntas reais a responder.");
  }
  if (!row.commercialTarget) {
    score -= 8;
    reasons.push("Sem destino comercial.");
    recommendations.push("Definir CTA contextual para a intenção do artigo.");
  }

  if (!metric) {
    return {
      status: reasons.length > 0 ? "needs-review" : "unmeasured",
      score: Math.max(0, score),
      reasons: reasons.length > 0 ? reasons : ["Sem métricas importadas do Search Console."],
      recommendations: recommendations.length > 0 ? recommendations : ["Importar CSV para acompanhar desempenho."],
    };
  }

  if (
    metric.impressions >= BLOG_SEO_THRESHOLDS.minImpressionsForCtrReview &&
    metric.clicks === 0 &&
    publishedAge > 21
  ) {
    score -= 12;
    reasons.push("Muitas impressões e zero cliques.");
    recommendations.push("Revisar title, description e abertura answer-first.");
  }

  const isQuickWin = isQuickWinCandidate(row, metric);
  if (isQuickWin) {
    reasons.push("Posição média em faixa de quick win.");
    recommendations.push("Atualizar conteúdo e reforçar links internos contextuais.");
  }
  const isLowCtrOpportunity =
    metric.impressions >= BLOG_SEO_THRESHOLDS.minImpressionsForCtrReview &&
    metric.ctr < BLOG_SEO_THRESHOLDS.lowCtrThreshold;
  if (isLowCtrOpportunity) {
    score -= 10;
    reasons.push("CTR baixo para a amostra atual.");
    recommendations.push("Revisar promessa do snippet sem inflar claims.");
  }
  if (metric.clicks > 0) {
    reasons.push("Já recebeu cliques.");
  }
  if (metric.impressions < BLOG_SEO_THRESHOLDS.minImpressionsForCtrReview && publishedAge <= 30) {
    reasons.push("Artigo recente com pouca amostra.");
    recommendations.push("Observar antes de classificar como fraco.");
  }

  const severeStructuralIssue = reasons.some((reason) =>
    ["Publicado sem fontes.", "Satélite sem pilar.", "Sem conteúdo carregável."].includes(reason),
  );
  const status: BlogHealthStatus = severeStructuralIssue
    ? "needs-review"
    : isQuickWin || isLowCtrOpportunity
      ? "opportunity"
      : score >= 82
        ? "healthy"
        : "needs-review";

  return { status, score: Math.max(0, score), reasons, recommendations };
}

export function buildBlogDecisionLists(
  rows: readonly AdminBlogPostRow[],
  metricsByUrl: Record<string, SearchConsolePageMetric>,
  healthByKey: Record<string, BlogHealthResult>,
): BlogDecisionLists {
  const optimizeNow = rows.filter((row) => {
    const metric = metricsByUrl[row.url];
    const health = healthByKey[`${row.articleId}:${row.locale}`];
    return Boolean(
      row.status === "published" &&
        metric &&
        (metric.impressions >= BLOG_SEO_THRESHOLDS.minImpressionsForCtrReview &&
          metric.ctr < BLOG_SEO_THRESHOLDS.lowCtrThreshold ||
          isQuickWinCandidate(row, metric)) &&
        health?.status !== "needs-review",
    );
  });

  const reviewContent = rows.filter((row) => {
    const health = healthByKey[`${row.articleId}:${row.locale}`];
    return health?.status === "needs-review" || health?.status === "draft";
  });

  const observe = rows.filter((row) => {
    const metric = metricsByUrl[row.url];
    const health = healthByKey[`${row.articleId}:${row.locale}`];
    return row.status === "published" && (!metric || metric.impressions < BLOG_SEO_THRESHOLDS.minImpressionsForCtrReview || health?.status === "unmeasured");
  });

  return { optimizeNow, reviewContent, observe };
}
