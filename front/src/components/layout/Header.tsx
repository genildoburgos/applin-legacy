"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

// Inline SVG components to avoid any lucide-react export issues
const MenuIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <line x1="4" x2="20" y1="12" y2="12" />
        <line x1="4" x2="20" y1="6" y2="6" />
        <line x1="4" x2="20" y1="18" y2="18" />
    </svg>
);

const XIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
    </svg>
);

export default function Header() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Prevent scrolling when mobile menu is open
    useEffect(() => {
        if (mobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
    }, [mobileMenuOpen]);

    const navLinks = [
        { name: 'Como funciona', href: '/#como-funciona' },
        { name: 'Modelos', href: '/#modelos' },
        { name: 'Preços', href: '/#precos' },
        { name: 'Perguntas frequentes', href: '/#faq' },
    ];

    return (
        <>
            <header
                className="absolute top-0 w-full z-50 transition-all duration-300 bg-[#040D1B]/95 backdrop-blur-md border-b border-slate-800"
            >
                <div className="container mx-auto px-6 lg:px-8 max-w-7xl h-20 flex items-center justify-between">

                    {/* Logo */}
                    <Link href="/" className="flex items-center" aria-label="Página inicial Applin">
                        <div className="relative h-8 md:h-12 w-32 md:w-40">
                            <Image
                                src="/applin/applin-vertical-logo.png"
                                alt="Applin Logo"
                                fill
                                className="object-contain object-left"
                                priority
                            />
                        </div>
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center gap-8" aria-label="Navegação principal">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                className="text-sm font-medium text-slate-400 hover:text-white transition-all duration-300 relative group"
                                aria-label={`Ir para ${link.name}`}
                            >
                                {link.name}
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-500 transition-all duration-300 group-hover:w-full"></span>
                            </Link>
                        ))}

                        <div className="flex items-center gap-4 ml-2">
                            <Link
                                href="/login"
                                className="text-sm font-medium text-slate-300 hover:text-white transition-colors duration-300"
                            >
                                Entrar
                            </Link>

                            <Link
                                href="/gerar"
                                className="px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 rounded-full transition-all duration-300 transform hover:scale-105 shadow-[0_0_20px_rgba(79,70,229,0.3)] active:scale-95"
                            >
                                Criar Currículo Grátis
                            </Link>
                        </div>
                    </nav>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden p-2 text-slate-300 hover:text-white transition-colors relative z-50"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
                        aria-expanded={mobileMenuOpen}
                    >
                        {mobileMenuOpen ? <XIcon className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
                    </button>
                </div>
            </header>

            {/* Mobile Menu Overlay */}
            <div
                className={`fixed inset-0 z-40 bg-black/80 backdrop-blur-sm transition-opacity duration-300 md:hidden ${mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                    }`}
                aria-hidden="true"
                onClick={() => setMobileMenuOpen(false)}
            />

            {/* Mobile Nav Drawer */}
            <div
                className={`fixed top-0 right-0 h-full w-[80%] max-w-sm bg-[#040D1B] z-50 shadow-2xl transform transition-transform duration-300 ease-in-out md:hidden flex flex-col pt-24 px-6 ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
                    }`}
            >
                <div className="flex flex-col space-y-6">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className="text-lg text-slate-300 hover:text-white font-medium py-2 border-b border-slate-800/50 transition-colors"
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            {link.name}
                        </Link>
                    ))}

                    <Link
                        href="/login"
                        className="text-lg text-slate-300 hover:text-white font-medium py-2 border-b border-slate-800/50 transition-colors"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        Entrar
                    </Link>

                    <Link
                        href="/gerar"
                        className="mt-6 px-6 py-3 text-center font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 rounded-lg transition-all duration-300 shadow-[0_0_20px_rgba(79,70,229,0.3)]"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        Criar Currículo Grátis
                    </Link>
                </div>
            </div>
        </>
    );
}
