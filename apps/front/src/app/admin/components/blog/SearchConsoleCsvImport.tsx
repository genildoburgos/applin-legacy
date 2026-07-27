"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { parseSearchConsoleCsv } from "../../lib/searchConsoleCsv";
import type { BlogSearchConsoleSnapshot, SearchConsolePageMetric } from "../../lib/searchConsoleCsv";

export interface SearchConsoleCsvImportProps {
  knownUrls: readonly string[];
  onImport: (snapshot: BlogSearchConsoleSnapshot) => void;
}

export function SearchConsoleCsvImport({ knownUrls, onImport }: SearchConsoleCsvImportProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    const csv = await file.text();
    const result = parseSearchConsoleCsv(csv);
    if (result.errors.length > 0) {
      setError(result.errors.join(" "));
      return;
    }

    const known = new Set(knownUrls);
    const unmatchedUrls = result.metrics
      .map((metric) => metric.url)
      .filter((url, index, urls) => !known.has(url) && urls.indexOf(url) === index);
    const metrics = result.metrics.reduce<SearchConsolePageMetric[]>((acc, metric) => {
      const existingIndex = acc.findIndex((item) => item.url === metric.url);
      if (existingIndex >= 0) {
        acc[existingIndex] = metric;
      } else {
        acc.push(metric);
      }
      return acc;
    }, []);

    onImport({
      importedAt: new Date().toISOString(),
      fileName: file.name,
      metrics,
      unmatchedUrls,
    });
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />
      <Button type="button" variant="outline" className="gap-2" onClick={() => inputRef.current?.click()}>
        <Upload className="h-4 w-4" />
        Importar Search Console
      </Button>
      {error && <span className="text-xs font-semibold text-rose-600">{error}</span>}
    </div>
  );
}
