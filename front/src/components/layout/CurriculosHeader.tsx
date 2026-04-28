"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, Sparkles, ChevronDown } from "lucide-react";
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

        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [mobileMenuOpen]);

    const navLinks = [
        { name: 'Como Funciona', href: '/curriculos#como-funciona' },
        { name: 'Melhorias', href: '/curriculos#melhorias' },
        { name: 'Testes ATS', href: '/curriculos#ats' },
        { name: 'Para Quem?', href: '/curriculos#para-quem' },
        { name: 'Transparência', href: '/curriculos#transparencia' },
        { name: 'Modelos de Currículo', href: '/curriculos#modelos' },
        { name: 'Prova de Valor', href: '/curriculos#prova-valor' },
        { name: 'Dúvidas Comuns', href: '/curriculos#objecoes' },
        { name: 'Planos', href: '/curriculos#precos' },
        { name: 'FAQ', href: '/curriculos#faq' },
    ];

    // TODO: Integrar com store de autenticação real no futuro (ex: useAuthStore)
    const isMockAuth = false;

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
                            <div className="relative group/nav">
                                <button className="flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground py-2 cursor-pointer">
                                    Explorar <ChevronDown size={14} className="transition-transform duration-200 group-hover/nav:rotate-180" />
                                </button>
                                {/* O dropdown é visível apenas enquanto há hover no elemento pai ou em si mesmo */}
                                <div className="absolute left-0 top-full hidden pt-1 group-hover/nav:block">
                                    <div className="w-56 rounded-xl border border-border bg-card p-2 shadow-2xl flex flex-col gap-1 z-50">
                                        {navLinks.map((link) => (
                                            <Link
                                                key={link.name}
                                                href={link.href}
                                                className="block rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground font-medium"
                                            >
                                                {link.name}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <Link href="/curriculos/modelos" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                                Modelos
                            </Link>
                            <Link href="/curriculos/planos" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                                Preços
                            </Link>
                            <Link href="/curriculos#faq" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                                FAQ
                            </Link>
                        </nav>
                    </div>

                    <div className="hidden md:flex items-center gap-3">
                        {isMockAuth ? (
                            <div className="flex items-center gap-4 mr-2 pr-4 border-r border-border/60">
                                <Link href="/app" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                                    Meus currículos
                                </Link>
                                <div className="h-8 w-8 rounded-full bg-brand/20 border border-brand/30 flex items-center justify-center text-sm font-bold text-brand cursor-pointer">
                                    U
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-4 mr-2 pr-4 border-r border-border/60">
                                <Link href="/curriculos/login" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                                    Entrar
                                </Link>
                                <Button asChild variant="outline" size="sm" className="font-semibold border-border/80 shadow-sm">
                                    <Link href="/curriculos/cadastro">
                                        Criar conta
                                    </Link>
                                </Button>
                            </div>
                        )}

                        <Button asChild variant="brand" className="h-10 rounded-lg px-5 font-semibold shadow-sm shadow-brand/20">
                            <Link href="/curriculos#formulario-geracao" className="flex items-center gap-2">
                                <Sparkles size={16} className="fill-current" />
                                Adaptar para uma vaga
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
                className={`fixed right-0 top-0 z-50 flex h-full w-[85%] max-w-sm transform flex-col border-l border-border bg-background px-6 pt-24 shadow-2xl transition-transform duration-300 ease-in-out md:hidden ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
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

                        {isMockAuth ? (
                            <Button asChild variant="outline" className="h-11 font-semibold" onClick={() => setMobileMenuOpen(false)}>
                                <Link href="/app" className="flex items-center gap-2">
                                    <div className="h-5 w-5 rounded-full bg-brand/20 flex items-center justify-center text-[10px] font-bold text-brand">U</div>
                                    Meus currículos
                                </Link>
                            </Button>
                        ) : (
                            <>
                                <Link href="/curriculos/login" className="px-1 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" onClick={() => setMobileMenuOpen(false)}>
                                    Entrar na minha conta
                                </Link>
                                <Button asChild variant="outline" className="h-11 font-semibold shadow-sm" onClick={() => setMobileMenuOpen(false)}>
                                    <Link href="/curriculos/cadastro">
                                        Criar conta grátis
                                    </Link>
                                </Button>
                            </>
                        )}

                        <Button asChild variant="brand" className="h-14 rounded-xl font-bold text-lg shadow-lg shadow-brand/20 mt-2" onClick={() => setMobileMenuOpen(false)}>
                            <Link href="/curriculos#formulario-geracao" className="flex items-center justify-center gap-2">
                                <Sparkles size={20} className="fill-current" />
                                Adaptar para uma vaga
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}
