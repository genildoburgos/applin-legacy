"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/Logo";
import { useTheme } from '@/components/providers/ThemeProvider';
import { THEME_PRESET } from '@/lib/theme';

export default function RootHeader() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { setTheme } = useTheme();
    useEffect(() => {
        setTheme(THEME_PRESET.LIGHT);
    }, [setTheme]);

    useEffect(() => {
        if (mobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
    }, [mobileMenuOpen]);

    return (
        <>
            <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-8">
                        <Link href="/" className="group flex items-center gap-2" aria-label="Página inicial Applin">
                            <Logo variant="curriculos" className="h-11 w-52 text-foreground transition-opacity group-hover:opacity-90" />
                        </Link>

                        <nav className="hidden items-center gap-6 md:flex" aria-label="Navegação de links">
                            <Link href="/modelos" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground">
                                Modelos
                            </Link>
                            <Link href="/precos" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground">
                                Preços
                            </Link>
                        </nav>
                    </div>

                    <nav className="hidden items-center gap-6 md:flex" aria-label="Ações da conta">
                        <Link href="/login" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground">
                            Login
                        </Link>
                        <Button asChild variant="brand" className="h-10 rounded-xl px-5 font-semibold">
                            <Link href="/cadastro">Criar currículo grátis</Link>
                        </Button>
                    </nav>

                    <button
                        className="relative z-50 rounded-md border border-border/80 bg-surface/70 p-2 text-muted-foreground transition-colors hover:bg-surface-hover/50 hover:text-foreground md:hidden"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
                        aria-expanded={mobileMenuOpen}
                    >
                        {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </button>
                </div>
            </header>

            <div
                className={`fixed inset-0 z-40 bg-background/70 backdrop-blur-sm transition-opacity duration-200 md:hidden ${mobileMenuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}
                aria-hidden="true"
                onClick={() => setMobileMenuOpen(false)}
            />

            <div
                className={`fixed right-0 top-0 z-50 flex h-full w-[82%] max-w-sm transform flex-col border-l border-border/80 bg-surface px-6 pt-24 shadow-sm transition-transform duration-200 ease-in-out md:hidden ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}
            >
                <div className="flex flex-col space-y-6">
                    <Link
                        href="/modelos"
                        className="border-b border-border/60 py-2 text-lg font-medium text-muted-foreground transition-colors hover:text-foreground"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        Modelos
                    </Link>

                    <Link
                        href="/precos"
                        className="border-b border-border/60 py-2 text-lg font-medium text-muted-foreground transition-colors hover:text-foreground"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        Preços
                    </Link>

                  <Link
                        href="/login"
                        className="border-b border-border/60 py-2 text-lg font-medium text-muted-foreground transition-colors hover:text-foreground"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        Login
                    </Link>

                    <Button asChild variant="brand" className="mt-6 h-11 rounded-xl font-semibold" onClick={() => setMobileMenuOpen(false)}>
                        <Link href="/cadastro">Criar currículo grátis</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}
