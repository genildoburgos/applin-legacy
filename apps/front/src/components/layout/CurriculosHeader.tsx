"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/Logo";
import { useTheme } from "@/components/providers/ThemeProvider";
import { THEME_PRESET } from "@/lib/theme";

export default function CurriculosHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { setTheme } = useTheme();

  useEffect(() => {
    setTheme(THEME_PRESET.LIGHT);
  }, [setTheme]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header className="fixed top-0 z-40 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-[68px] sm:px-6 lg:px-8">
          <Link href="/" className="group flex items-center gap-2" aria-label="Applin">
            <Logo variant="curriculos" className="h-8 w-auto" />
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <Link href="/modelos" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Modelos
            </Link>
            <Link href="/precos" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Precos
            </Link>
            <Button asChild size="sm" className="bg-brand px-4 font-bold text-brand-foreground hover:bg-brand/90">
              <Link href="/canvas">Criar curriculo gratis</Link>
            </Button>
          </nav>

          <button
            className="relative z-50 p-2 text-muted-foreground transition-colors hover:text-foreground md:hidden"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-40 bg-background/60 backdrop-blur-sm transition-opacity duration-300 md:hidden ${mobileMenuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}
        aria-hidden="true"
        onClick={() => setMobileMenuOpen(false)}
      />

      <div
        className={`fixed right-0 top-0 z-50 flex h-full w-[85%] max-w-sm transform flex-col border-l border-border/40 bg-surface px-6 pt-24 shadow-soft transition-transform duration-300 ease-in-out md:hidden ${mobileMenuOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex flex-col space-y-4">
          <Link href="/modelos" className="text-sm font-medium text-muted-foreground" onClick={() => setMobileMenuOpen(false)}>
            Modelos
          </Link>
          <Link href="/precos" className="text-sm font-medium text-muted-foreground" onClick={() => setMobileMenuOpen(false)}>
            Precos
          </Link>
          <Button asChild className="h-11 bg-brand font-bold text-brand-foreground hover:bg-brand/90 shadow-sm" onClick={() => setMobileMenuOpen(false)}>
            <Link href="/canvas">Criar curriculo gratis</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
