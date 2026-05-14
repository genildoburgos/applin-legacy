"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, Moon, Sun, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/Logo";
import { useTheme } from '@/components/providers/ThemeProvider';
import { THEME_PRESET } from '@/lib/theme';

export default function RootHeader() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { theme, setTheme } = useTheme();
    const isDark = theme === THEME_PRESET.OBSIDIAN;
    const ThemeIcon = isDark ? Moon : Sun;

    const toggleTheme = () => {
        setTheme(isDark ? THEME_PRESET.LIGHT : THEME_PRESET.OBSIDIAN);
    };

    useEffect(() => {
        if (mobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
    }, [mobileMenuOpen]);

    return (
        <>
            <header className="w-full bg-background">
                <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link href="/" className="group flex items-center gap-2" aria-label="Página inicial Applin">
                        <Logo variant="curriculos" className="h-10 w-48 text-foreground transition-opacity group-hover:opacity-90" />
                    </Link>

                    <nav className="hidden items-center gap-8 md:flex" aria-label="Navegação principal">
                        <Link
                            href="/modelos"
                            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground"
                        >
                            Modelos
                        </Link>

                        <Link
                            href="/precos"
                            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground"
                        >
                            Preços
                        </Link>

                        <button
                            type="button"
                            onClick={toggleTheme}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border/70 bg-surface/70 text-muted-foreground transition-colors hover:bg-surface-hover/55 hover:text-foreground"
                            aria-label={isDark ? "Ativar tema claro" : "Ativar tema escuro"}
                            title={isDark ? "Tema claro" : "Tema escuro"}
                        >
                            <ThemeIcon className="h-4 w-4" />
                        </button>

                        <Link
                            href="/login"
                            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground"
                        >
                            Entrar
                        </Link>

                        <Button asChild variant="brand" className="ml-2 h-10 rounded-xl px-5 font-semibold">
                            <Link href="/cadastro">Criar conta</Link>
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

                    <button
                        type="button"
                        onClick={toggleTheme}
                        className="inline-flex items-center gap-2 border-b border-border/60 py-2 text-lg font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <ThemeIcon className="h-4 w-4" />
                        {isDark ? 'Tema claro' : 'Tema escuro'}
                    </button>

                    <Link
                        href="/login"
                        className="border-b border-border/60 py-2 text-lg font-medium text-muted-foreground transition-colors hover:text-foreground"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        Entrar
                    </Link>

                    <Button asChild variant="brand" className="mt-6 h-11 rounded-xl font-semibold" onClick={() => setMobileMenuOpen(false)}>
                        <Link href="/cadastro">Criar conta</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}
