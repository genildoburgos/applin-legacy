"use client";

import Link from "next/link";
import type { SearchResult } from "@/lib/editorial/searchArticles";

interface SearchResultsProps {
  results: SearchResult[];
  query: string;
  onSelect?: () => void;
}

export default function SearchResults({ results, query, onSelect }: SearchResultsProps) {
  if (query.trim().length < 2) return <p className="mt-4 text-sm text-neutral-600" aria-live="polite">Digite pelo menos dois caracteres.</p>;
  return <div className="mt-4" aria-live="polite" aria-atomic="true">
    {results.length === 0 ? <p>Nenhum artigo encontrado para &apos;{query}&apos;</p> : <>
      <p className="mb-3 text-sm text-neutral-600">{results.length} resultado{results.length === 1 ? "" : "s"}</p>
      <ul className="max-h-[60vh] divide-y divide-[var(--editorial-border)] overflow-y-auto">
        {results.map(({ article, matchField }) => <li key={`${article.articleId}-${article.locale}`}>
          <Link href={`/blog/${article.slug}`} onClick={onSelect} className="block py-3 focus-visible:outline-2 focus-visible:outline-offset-[-2px]">
            <span className="block font-bold">{article.title}</span>
            <span className="mt-1 block text-sm text-neutral-600">{article.category} · correspondência em {matchField}</span>
          </Link>
        </li>)}
      </ul>
    </>}
  </div>;
}
