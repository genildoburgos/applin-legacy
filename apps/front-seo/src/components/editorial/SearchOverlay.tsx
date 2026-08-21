"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { blogPostsFromRegistry } from "@/content/blog/registry";
import { searchArticles } from "@/lib/editorial/searchArticles";
import SearchInput from "./SearchInput";
import SearchResults from "./SearchResults";

interface SearchOverlayProps { open: boolean; onClose: () => void; }

export default function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const updateQuery = useCallback((value: string) => setQuery(value), []);
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose, open]);
  if (!open) return null;
  const results = searchArticles(blogPostsFromRegistry, query);
  return <div className="editorial fixed inset-0 z-50 bg-black/55 p-4 sm:p-8" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section role="dialog" aria-modal="true" aria-labelledby="search-title" className="mx-auto mt-12 max-w-2xl rounded-[var(--editorial-radius)] border border-[var(--editorial-border)] bg-[var(--editorial-surface)] p-5 text-[var(--editorial-body-text)] sm:p-7">
      <div className="mb-4 flex items-center justify-between"><h2 id="search-title" className="text-xl font-bold">Pesquisar no Applin</h2>
        <button type="button" onClick={onClose} aria-label="Fechar pesquisa" className="rounded-sm p-2"><X aria-hidden="true" /></button></div>
      <SearchInput onQueryChange={updateQuery} onClose={onClose} />
      <SearchResults results={results} query={query} onSelect={onClose} />
    </section>
  </div>;
}
