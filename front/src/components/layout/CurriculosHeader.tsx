"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, LogIn, UserPlus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/Logo";

export default function CurriculosHeader() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        if (mobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
    }, [mobileMenuOpen]);

    const navLinks = [
        { name: 'Como funciona', href: '/curriculos#como-funciona' },
        { name: 'ATS', href: '/curriculos#ats' },
        { name: 'Modelos', href: '/curriculos#modelos' },
        { name: 'Preços', href: '/curriculos#precos' },
        { name: 'FAQ', href: '/curriculos#faq' },
    ];

    return (
        <>
            <header
                className="fixed top-0 z-50 w-full border-b border-border/80 bg-background/95 backdrop-blur-md"
            >
                <div className="container mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

                    <div className="flex items-center gap-10">
                        <Link href="/curriculos" className="flex items-center gap-2 group" aria-label="Currículos Applin">
                            <Logo variant="curriculos" className="h-10 w-48 text-foreground" />
                        </Link>

                        <nav className="hidden lg:flex items-center gap-6" aria-label="Navegação Currículos">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className="group relative text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                                >
                                    {link.name}
                                    <span className="absolute -bottom-1 left-0 h-0.5 w-0 bg-brand transition-all duration-300 group-hover:w-full" />
                                </Link>
                            ))}
                        </nav>
                    </div>

                    <div className="hidden md:flex items-center gap-3">
                        <div className="flex items-center gap-1 mr-2 pr-4 border-r border-border/60">
                            <Button asChild variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground font-medium">
                                <Link href="/app?auth=login" className="flex items-center gap-2">
                                    <LogIn size={16} />
                                    Entrar
                                </Link>
                            </Button>
                            <Button asChild variant="outline" size="sm" className="text-muted-foreground hover:text-foreground font-medium border-border/60">
                                <Link href="/app?auth=signup" className="flex items-center gap-2">
                                    <UserPlus size={16} />
                                    Criar conta
                                </Link>
                            </Button>
                        </div>

                        <Button asChild variant="brand" className="h-10 rounded-lg px-5 font-semibold shadow-sm shadow-brand/20">
                            <Link href="/curriculos#gerar" className="flex items-center gap-2">
                                <Sparkles size={16} className="fill-current" />
                                Adaptar meu currículo
                            </Link>
                        </Button>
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
                className={`fixed inset-0 z-40 bg-slate-950/30 backdrop-blur-sm transition-opacity duration-300 md:hidden ${mobileMenuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
                    }`}
                aria-hidden="true"
                onClick={() => setMobileMenuOpen(false)}
            />

            <div
                className={`fixed right-0 top-0 z-50 flex h-full w-[85%] max-w-sm transform flex-col border-l border-border bg-background px-6 pt-24 shadow-2xl transition-transform duration-300 ease-in-out md:hidden ${
                    mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
                }`}
            >
                <div className="flex flex-col h-full">
                    <nav className="flex flex-col space-y-4 mb-8">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60 mb-1">Navegação</p>
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                className="flex items-center py-2 text-lg font-medium text-muted-foreground transition-colors hover:text-foreground active:text-brand"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                {link.name}
                            </Link>
                        ))}
                    </nav>

                    <div className="mt-auto pb-10 flex flex-col gap-4 border-t border-border pt-8">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60 mb-1">Minha Conta</p>
                        <div className="grid grid-cols-2 gap-3">
                            <Button asChild variant="outline" className="h-11 font-semibold" onClick={() => setMobileMenuOpen(false)}>
                                <Link href="/app?auth=login" className="flex items-center gap-2">
                                    <LogIn size={18} />
                                    Entrar
                                </Link>
                            </Button>
                            <Button asChild variant="outline" className="h-11 font-semibold" onClick={() => setMobileMenuOpen(false)}>
                                <Link href="/app?auth=signup" className="flex items-center gap-2">
                                    <UserPlus size={18} />
                                    Criar conta
                                </Link>
                            </Button>
                        </div>
                        
                        <Button asChild variant="brand" className="h-14 rounded-xl font-bold text-lg shadow-lg shadow-brand/20 mt-2" onClick={() => setMobileMenuOpen(false)}>
                            <Link href="/curriculos#gerar" className="flex items-center justify-center gap-2">
                                <Sparkles size={20} className="fill-current" />
                                Adaptar meu currículo agora
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}
