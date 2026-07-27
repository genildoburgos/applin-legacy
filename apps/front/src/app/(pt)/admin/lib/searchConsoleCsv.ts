export interface SearchConsolePageMetric {
  url: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface BlogSearchConsoleSnapshot {
  importedAt: string;
  fileName: string;
  periodLabel?: string;
  metrics: SearchConsolePageMetric[];
  unmatchedUrls: string[];
}

export interface SearchConsoleCsvParseResult {
  metrics: SearchConsolePageMetric[];
  errors: string[];
}

type SearchConsoleColumn = "url" | "clicks" | "impressions" | "ctr" | "position";

const COLUMN_ALIASES: Record<SearchConsoleColumn, readonly string[]> = {
  url: ["page", "pagina", "página", "páginas principais", "paginas principais"],
  clicks: ["clicks", "cliques"],
  impressions: ["impressions", "impressoes", "impressões"],
  ctr: ["ctr"],
  position: ["position", "posicao", "posição"],
};

function normalizeHeader(value: string): string {
  return value
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = "";
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];
    if (char === "\"" && quoted && next === "\"") {
      current += "\"";
      index += 1;
    } else if (char === "\"") {
      quoted = !quoted;
    } else if (char === delimiter && !quoted) {
      cells.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  cells.push(current);
  return cells.map((cell) => cell.trim());
}

function detectDelimiter(headerLine: string): string {
  const commaCount = parseCsvLine(headerLine, ",").length;
  const semicolonCount = parseCsvLine(headerLine, ";").length;
  return semicolonCount > commaCount ? ";" : ",";
}

function normalizeNumericString(value: string): string | undefined {
  const trimmed = value.trim().replace(/\s/g, "").replace("%", "");
  if (!trimmed) return undefined;
  if (!/^-?[\d.,]+$/.test(trimmed)) return undefined;

  const hasComma = trimmed.includes(",");
  const hasDot = trimmed.includes(".");

  if (hasComma && hasDot) {
    const lastComma = trimmed.lastIndexOf(",");
    const lastDot = trimmed.lastIndexOf(".");
    return lastComma > lastDot ? trimmed.replace(/\./g, "").replace(",", ".") : trimmed.replace(/,/g, "");
  }

  if (hasComma) {
    const parts = trimmed.split(",");
    if (parts.length > 2) {
      return parts.every((part, index) => index === 0 ? part.length >= 1 && part.length <= 3 : part.length === 3)
        ? parts.join("")
        : undefined;
    }

    const [integer, fraction] = parts;
    if (!fraction) return undefined;
    return fraction.length === 3 && integer.length <= 3 ? `${integer}${fraction}` : `${integer}.${fraction}`;
  }

  if (hasDot) {
    const parts = trimmed.split(".");
    if (parts.length > 2) {
      return parts.every((part, index) => index === 0 ? part.length >= 1 && part.length <= 3 : part.length === 3)
        ? parts.join("")
        : undefined;
    }

    const [integer, fraction] = parts;
    if (!fraction) return undefined;
    return fraction.length === 3 && integer.length <= 3 ? `${integer}${fraction}` : `${integer}.${fraction}`;
  }

  return trimmed;
}

function parseRequiredNumber(value: string): number | undefined {
  const normalized = normalizeNumericString(value);
  if (!normalized) return undefined;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function parseCtr(value: string): number | undefined {
  const parsed = parseRequiredNumber(value);
  if (parsed === undefined) return undefined;
  return value.includes("%") || parsed > 1 ? parsed / 100 : parsed;
}

export function normalizeSearchConsoleUrl(value: string): string {
  const raw = value.trim();
  if (!raw) return "/";

  try {
    const parsed = raw.startsWith("http://") || raw.startsWith("https://")
      ? new URL(raw)
      : new URL(raw, "https://applin.com.br");
    const pathname = parsed.pathname.replace(/\/{2,}/g, "/").replace(/\/$/, "");
    return pathname || "/";
  } catch {
    const withoutQuery = raw.split(/[?#]/)[0] ?? "/";
    const withLeadingSlash = withoutQuery.startsWith("/") ? withoutQuery : `/${withoutQuery}`;
    return withLeadingSlash.replace(/\/{2,}/g, "/").replace(/\/$/, "") || "/";
  }
}

export function parseSearchConsoleCsv(csv: string): SearchConsoleCsvParseResult {
  const lines = csv.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length < 2) {
    return { metrics: [], errors: ["CSV sem linhas de dados."] };
  }

  const delimiter = detectDelimiter(lines[0]);
  const headers = parseCsvLine(lines[0], delimiter).map(normalizeHeader);
  const indexes = {} as Record<SearchConsoleColumn, number>;
  const errors: string[] = [];

  (Object.keys(COLUMN_ALIASES) as SearchConsoleColumn[]).forEach((column) => {
    const index = headers.findIndex((header) => COLUMN_ALIASES[column].map(normalizeHeader).includes(header));
    if (index >= 0) {
      indexes[column] = index;
    } else {
      errors.push(`Coluna obrigatória ausente: ${column}.`);
    }
  });

  if (errors.length > 0) {
    return { metrics: [], errors };
  }

  const metrics: SearchConsolePageMetric[] = [];

  lines.slice(1).forEach((line, index) => {
    const lineNumber = index + 2;
    const cells = parseCsvLine(line, delimiter);
    const rawUrl = cells[indexes.url] ?? "";
    const clicks = parseRequiredNumber(cells[indexes.clicks] ?? "");
    const impressions = parseRequiredNumber(cells[indexes.impressions] ?? "");
    const ctr = parseCtr(cells[indexes.ctr] ?? "");
    const position = parseRequiredNumber(cells[indexes.position] ?? "");

    if (!rawUrl.trim()) errors.push(`Linha ${lineNumber}: URL ausente.`);
    if (clicks === undefined) errors.push(`Linha ${lineNumber}: Cliques inválidos.`);
    if (impressions === undefined) errors.push(`Linha ${lineNumber}: Impressões inválidas.`);
    if (ctr === undefined) errors.push(`Linha ${lineNumber}: CTR inválido.`);
    if (position === undefined) errors.push(`Linha ${lineNumber}: Posição inválida.`);

    if (rawUrl.trim() && clicks !== undefined && impressions !== undefined && ctr !== undefined && position !== undefined) {
      metrics.push({
        url: normalizeSearchConsoleUrl(rawUrl),
        clicks: Math.round(clicks),
        impressions: Math.round(impressions),
        ctr,
        position,
      });
    }
  });

  return { metrics: errors.length > 0 ? [] : metrics, errors };
}

export function matchSearchConsoleMetrics(
  urls: readonly string[],
  metrics: readonly SearchConsolePageMetric[],
): { byUrl: Record<string, SearchConsolePageMetric>; unmatchedUrls: string[] } {
  const urlSet = new Set(urls.map(normalizeSearchConsoleUrl));
  const byUrl: Record<string, SearchConsolePageMetric> = {};
  const unmatchedUrls: string[] = [];

  metrics.forEach((metric) => {
    const normalizedUrl = normalizeSearchConsoleUrl(metric.url);
    if (urlSet.has(normalizedUrl)) {
      byUrl[normalizedUrl] = { ...metric, url: normalizedUrl };
    } else if (!unmatchedUrls.includes(normalizedUrl)) {
      unmatchedUrls.push(normalizedUrl);
    }
  });

  return { byUrl, unmatchedUrls };
}
