"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Menu, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/Logo";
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

  const openSearch = () => {
    setMobileMenuOpen(false);
    setSearchOpen(true);
  };

  return <>
    <header className="sticky top-0 z-40 w-full overflow-x-clip border-b border-[var(--editorial-header-border)] bg-[var(--editorial-header)] text-[var(--editorial-text-on-header)]">
      <div className="border-b border-[var(--editorial-header-border-inner)]">
        <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 sm:px-6">
          <div className="flex min-w-0 items-center justify-self-start">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <button type="button" aria-label="Abrir menu" className="flex size-10 shrink-0 items-center justify-center rounded-sm hover:bg-[var(--editorial-hover-bg)] focus-visible:outline-2 focus-visible:outline-offset-2">
                  <Menu aria-hidden="true" />
                </button>
              </SheetTrigger>
              <SheetContent className="editorial bg-[var(--editorial-header)] text-[var(--editorial-text-on-header)]">
                <SheetTitle className="px-4 pt-5 text-xl text-[var(--editorial-text-on-header)]">Menu editorial</SheetTitle>
                <div className="flex flex-col gap-5 p-4">
                  <EditorialNav items={EDITORIAL_NAV_ITEMS} activeSection={activeSection} orientation="vertical" onItemClick={() => setMobileMenuOpen(false)} />
                  <button type="button" onClick={openSearch} className="flex items-center gap-2 rounded-sm px-2 py-2 font-semibold hover:bg-[var(--editorial-hover-bg)]"><Search size={20} /> Buscar artigos</button>
                  <a href="https://services.applin.com.br/servicos" target="_blank" rel="noopener noreferrer" className="rounded-[var(--editorial-radius)] bg-[var(--editorial-cta-bg)] px-4 py-2.5 text-center text-sm font-bold text-[var(--editorial-cta-text)]">Acessar o Applin</a>
                </div>
              </SheetContent>
            </Sheet>
            <button type="button" onClick={openSearch} className="ml-1 hidden h-10 items-center gap-2 rounded-sm px-3 text-sm font-semibold hover:bg-[var(--editorial-hover-bg)] focus-visible:outline-2 lg:flex" aria-label="Buscar artigos">
              <Search size={19} aria-hidden="true" /> Buscar artigos
            </button>
          </div>

          <Link href="/" aria-label="Applin — página inicial" className="justify-self-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2">
            <Logo variant="applin" locale="pt" className="h-8 w-auto text-[var(--editorial-text-on-header)] sm:h-9" />
          </Link>

          <a href="https://services.applin.com.br/servicos" target="_blank" rel="noopener noreferrer" className="max-w-full justify-self-end whitespace-nowrap rounded-[var(--editorial-radius)] bg-[var(--editorial-cta-bg)] px-2.5 py-2 text-xs font-bold text-[var(--editorial-cta-text)] focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-4 sm:py-2.5 sm:text-sm">Acessar o Applin</a>
        </div>
      </div>

      <div className="overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="mx-auto flex h-11 min-w-max max-w-7xl items-center justify-start px-3 lg:justify-center lg:px-6">
          <EditorialNav items={EDITORIAL_NAV_ITEMS} activeSection={activeSection} orientation="horizontal" />
        </div>
      </div>
    </header>
    <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
  </>;
}
