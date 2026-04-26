"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Header() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        if (mobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
    }, [mobileMenuOpen]);

    const navLinks = [
        { name: 'Planos', href: '/planos' },
    ];

    return (
        <>
            <header
                className="fixed top-0 z-50 w-full border-b border-border/80 bg-background/95 backdrop-blur-md"
            >
                <div className="container mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

                    <Link href="/" className="flex items-center gap-2 group" aria-label="Página inicial Applin">
                        <div className="relative h-10 w-32">
                            <Image
                                src="/applin/applin-logo.png"
                                alt="Applin Logo"
                                fill
                                className="object-contain object-left"
                                priority
                            />
                        </div>
                    </Link>

                    <nav className="hidden md:flex items-center gap-8" aria-label="Navegação principal">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                className="group relative text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                                aria-label={`Ir para ${link.name}`}
                            >
                                {link.name}
                                <span className="absolute -bottom-1 left-0 h-0.5 w-0 bg-brand transition-all duration-300 group-hover:w-full" />
                            </Link>
                        ))}

                        <Button asChild variant="brand" className="ml-2 h-10 rounded-lg px-5 font-semibold">
                            <Link href="/curriculos">Criar Currículo</Link>
                        </Button>
                    </nav>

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
                className={`fixed right-0 top-0 z-50 flex h-full w-[80%] max-w-sm transform flex-col border-l border-border bg-background px-6 pt-24 shadow-2xl transition-transform duration-300 ease-in-out md:hidden ${
                    mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
                }`}
            >
                <div className="flex flex-col space-y-6">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className="border-b border-border py-2 text-lg font-medium text-muted-foreground transition-colors hover:text-foreground"
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            {link.name}
                        </Link>
                    ))}

                    <Link
                        href="/login"
                        className="border-b border-border py-2 text-lg font-medium text-muted-foreground transition-colors hover:text-foreground"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        Entrar
                    </Link>

                    <Button asChild variant="brand" className="mt-6 h-11 rounded-lg font-semibold" onClick={() => setMobileMenuOpen(false)}>
                        <Link href="/curriculos">Criar Currículo Grátis</Link>
                    </Button>
                </div>
            </div>
        </>
    );
}
