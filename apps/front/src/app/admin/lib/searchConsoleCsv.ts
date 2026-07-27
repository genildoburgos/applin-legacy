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
  url: ["page", "pagina", "página"],
  clicks: ["clicks", "cliques"],
  impressions: ["impressions", "impressoes", "impressões"],
  ctr: ["ctr"],
  position: ["position", "posicao", "posição"],
};

function normalizeHeader(value: string): string {
  return value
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
  const commaCount = (headerLine.match(/,/g) ?? []).length;
  const semicolonCount = (headerLine.match(/;/g) ?? []).length;
  return semicolonCount > commaCount ? ";" : ",";
}

function parseNumber(value: string): number {
  const trimmed = value.trim().replace("%", "");
  if (!trimmed) return 0;
  const normalized = trimmed.includes(",") && !trimmed.includes(".")
    ? trimmed.replace(",", ".")
    : trimmed.replace(/,/g, "");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseCtr(value: string): number {
  const parsed = parseNumber(value);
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

  const metrics = lines.slice(1).map((line) => {
    const cells = parseCsvLine(line, delimiter);
    return {
      url: normalizeSearchConsoleUrl(cells[indexes.url] ?? ""),
      clicks: Math.round(parseNumber(cells[indexes.clicks] ?? "")),
      impressions: Math.round(parseNumber(cells[indexes.impressions] ?? "")),
      ctr: parseCtr(cells[indexes.ctr] ?? ""),
      position: parseNumber(cells[indexes.position] ?? ""),
    } satisfies SearchConsolePageMetric;
  });

  return { metrics, errors: [] };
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
