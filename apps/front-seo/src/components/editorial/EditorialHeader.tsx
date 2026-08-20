"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Menu, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useActiveSectionObserver } from "@/hooks/useActiveSectionObserver";
import EditorialNav from "./EditorialNav";
import { EDITORIAL_NAV_ITEMS } from "./editorial-nav-config";

const SearchOverlay = dynamic(() => import("./SearchOverlay"), { ssr: false });
const sectionIds = EDITORIAL_NAV_ITEMS.flatMap((item) => item.anchor ? [item.anchor] : []);

export default function EditorialHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const activeSection = useActiveSectionObserver(sectionIds);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => event.matches && setMobileMenuOpen(false);
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);
  const openSearch = () => { setMobileMenuOpen(false); setSearchOpen(true); };
  const cta = <a href="https://app.applin.com.br" target="_blank" rel="noopener noreferrer" className="rounded-[var(--editorial-radius)] bg-[var(--editorial-cta-bg)] px-4 py-2.5 text-sm font-bold text-[var(--editorial-cta-text)] focus-visible:outline-2 focus-visible:outline-offset-2">Acessar o Applin</a>;
  return <>
    <header className="sticky top-0 z-40 border-b border-black/20 bg-[var(--editorial-header)] text-[var(--editorial-text-on-header)]">
      <div className="mx-auto grid min-h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 sm:px-6">
        <div className="hidden justify-self-start lg:block"><EditorialNav items={EDITORIAL_NAV_ITEMS} activeSection={activeSection} orientation="horizontal" /></div>
        <Link href="/" className="justify-self-start text-2xl font-black tracking-tight lg:justify-self-center" aria-label="Applin — página inicial">Applin</Link>
        <div className="hidden items-center justify-self-end gap-3 lg:flex">
          <button type="button" onClick={openSearch} aria-label="Pesquisar artigos" className="rounded-sm p-2 focus-visible:outline-2"><Search aria-hidden="true" /></button>{cta}
        </div>
        <div className="col-start-3 flex justify-self-end lg:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild><button type="button" aria-label="Abrir menu" className="p-2"><Menu aria-hidden="true" /></button></SheetTrigger>
            <SheetContent className="editorial bg-[var(--editorial-header)] text-[var(--editorial-text-on-header)]">
              <SheetTitle className="px-4 pt-5 text-xl text-[var(--editorial-text-on-header)]">Applin</SheetTitle>
              <div className="flex flex-col gap-5 p-4"><EditorialNav items={EDITORIAL_NAV_ITEMS} activeSection={activeSection} orientation="vertical" onItemClick={() => setMobileMenuOpen(false)} />
                <button type="button" onClick={openSearch} className="flex items-center gap-2 rounded-sm px-2 py-2 font-semibold"><Search size={20} /> Pesquisar artigos</button>{cta}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
    <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
  </>;
}
