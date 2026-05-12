"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, Moon, Sun, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/Logo";
import { useTheme } from '@/components/providers/ThemeProvider';
import { THEME_PRESET } from '@/lib/theme';

export default function CurriculosHeader() {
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

        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [mobileMenuOpen]);

    // TODO: Integrar com store de autenticação real no futuro (ex: useAuthStore)
    const isMockAuth = false;

    return (
        <>
            <header
                className="fixed top-0 z-40 w-full border-b border-border/45 bg-background/86 backdrop-blur-md"
            >
                <div className="container mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

                    <div className="flex items-center gap-10">
                        <Link href="/" className="flex items-center gap-2 group" aria-label="Applin">
                            <Logo variant="curriculos" className="h-10 w-48 text-foreground" />
                        </Link>
                    </div>

                    <div className="hidden md:flex items-center gap-3">
                        <button
                            type="button"
                            onClick={toggleTheme}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border/70 bg-surface/70 text-muted-foreground transition-colors hover:bg-surface-hover/55 hover:text-foreground"
                            aria-label={isDark ? "Ativar tema claro" : "Ativar tema escuro"}
                            title={isDark ? "Tema claro" : "Tema escuro"}
                        >
                            <ThemeIcon className="h-4 w-4" />
                        </button>

                        {isMockAuth ? (
                            <div className="flex items-center gap-4 mr-2 pr-4 border-r border-border/45">
                                <Link href="/app" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                                    Meus currículos
                                </Link>
                                <div className="h-8 w-8 rounded-full bg-brand/20 border border-brand/30 flex items-center justify-center text-sm font-bold text-brand cursor-pointer">
                                    U
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-4 mr-2 pr-4 border-r border-border/45">
                                <Link href="/" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                                    Entrar
                                </Link>
                                <Button asChild variant="outline" size="sm" className="font-semibold border-border/70 shadow-sm">
                                    <Link href="/cadastro">
                                        Criar conta
                                    </Link>
                                </Button>
                            </div>
                        )}
                    </div>

                    <button
                        className="relative z-50 p-2 text-muted-foreground transition-colors hover:text-foreground md:hidden"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
                        aria-expanded={mobileMenuOpen}
                    >
                        {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </button>
                </div>
            </header>

            <div
                className={`fixed inset-0 z-40 bg-background/62 backdrop-blur-sm transition-opacity duration-300 md:hidden ${mobileMenuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
                    }`}
                aria-hidden="true"
                onClick={() => setMobileMenuOpen(false)}
            />

            <div
                className={`fixed right-0 top-0 z-50 flex h-full w-[85%] max-w-sm transform flex-col border-l border-border/45 bg-surface px-6 pt-24 shadow-soft transition-transform duration-300 ease-in-out md:hidden ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
                    }`}
            >
                <div className="flex flex-col h-full">
                    <div className="mt-auto pb-10 flex flex-col gap-4">
                        <button
                            type="button"
                            onClick={toggleTheme}
                            className="inline-flex items-center gap-2 border-b border-border/60 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                        >
                            <ThemeIcon className="h-4 w-4" />
                            {isDark ? 'Tema claro' : 'Tema escuro'}
                        </button>

                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60 mb-1">Minha Conta</p>

                        {isMockAuth ? (
                            <Button asChild variant="outline" className="h-11 font-semibold" onClick={() => setMobileMenuOpen(false)}>
                                <Link href="/app" className="flex items-center gap-2">
                                    <div className="h-5 w-5 rounded-full bg-brand/20 flex items-center justify-center text-[10px] font-bold text-brand">U</div>
                                    Meus currículos
                                </Link>
                            </Button>
                        ) : (
                            <>
                                <Link href="/" className="px-1 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" onClick={() => setMobileMenuOpen(false)}>
                                    Entrar na minha conta
                                </Link>
                                <Button asChild variant="outline" className="h-11 font-semibold shadow-sm" onClick={() => setMobileMenuOpen(false)}>
                                    <Link href="/cadastro">
                                        Criar conta grátis
                                    </Link>
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
