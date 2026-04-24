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

export default function Header({ variant }: { variant?: 'default' | 'cv' }) {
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
        { name: 'Como funciona', href: '/curriculos#como-funciona' },
        { name: 'Modelos', href: '/curriculos#modelos' },
        { name: 'Preços', href: '/curriculos#precos' },
        { name: 'Perguntas frequentes', href: '/curriculos#faq' },
    ];

    return (
        <>
            <header
                className={`absolute top-0 w-full z-50 transition-all duration-300 backdrop-blur-md border-b ${
                    variant === 'cv' 
                    ? 'bg-[#0A0F14]/95 border-slate-800/50' 
                    : 'bg-white/80 border-slate-200'
                }`}
            >
                <div className="container mx-auto px-6 lg:px-8 max-w-7xl h-20 flex items-center justify-between">

                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group" aria-label="Página inicial Applin">
                        <div className="relative h-14 md:h-12 w-36 md:w-40 scale-[1.2]">
                            <Image
                                src="/applin/applin-vertical-logo-yellow.png"
                                alt="Applin Logo"
                                fill
                                className="object-contain object-left"
                                priority
                            />
                        </div>
                        {variant === 'cv' && (
                            <span className="text-2xl font-bold text-white -ml-8 mb-1">
                                <span className="text-[#EAB308]">CV</span>
                            </span>
                        )}
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center gap-8" aria-label="Navegação principal">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                className={`text-sm font-medium transition-all duration-300 relative group ${
                                    variant === 'cv' ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                                }`}
                                aria-label={`Ir para ${link.name}`}
                            >
                                {link.name}
                                <span className={`absolute -bottom-1 left-0 w-0 h-0.5 transition-all duration-300 group-hover:w-full ${
                                    variant === 'cv' ? 'bg-[#EAB308]' : 'bg-slate-900'
                                }`}></span>
                            </Link>
                        ))}

                        <div className="flex items-center gap-6 ml-2">
                            <Link
                                href="/login"
                                className={`text-sm font-medium transition-colors duration-300 ${
                                    variant === 'cv' ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                Entrar
                            </Link>

                            <Link
                                href="/curriculos"
                                className={`px-6 py-2.5 text-sm font-bold rounded-full transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                                    variant === 'cv' 
                                    ? 'text-slate-900 bg-[#EAB308] hover:bg-[#FACC15] shadow-[0_0_20px_rgba(234,179,8,0.2)]' 
                                    : 'text-white bg-slate-900 hover:bg-slate-800'
                                }`}
                            >
                                Criar Currículo Grátis
                            </Link>
                        </div>
                    </nav>

                    {/* Mobile Menu Button */}
                    <button
                        className={`md:hidden p-2 transition-colors relative z-50 ${
                            variant === 'cv' ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                        }`}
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
                className={`fixed top-0 right-0 h-full w-[80%] max-w-sm z-50 shadow-2xl transform transition-transform duration-300 ease-in-out md:hidden flex flex-col pt-24 px-6 ${
                    mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
                } ${variant === 'cv' ? 'bg-[#0A0F14]' : 'bg-white'}`}
            >
                <div className="flex flex-col space-y-6">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className={`text-lg font-medium py-2 border-b transition-colors ${
                                variant === 'cv' 
                                ? 'text-slate-300 hover:text-white border-slate-800/50' 
                                : 'text-slate-600 hover:text-slate-900 border-slate-100'
                            }`}
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            {link.name}
                        </Link>
                    ))}

                    <Link
                        href="/login"
                        className={`text-lg font-medium py-2 border-b transition-colors ${
                            variant === 'cv' 
                            ? 'text-slate-400 hover:text-white border-slate-800/50' 
                            : 'text-slate-500 hover:text-slate-900 border-slate-100'
                        }`}
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        Entrar
                    </Link>

                    <Link
                        href="/curriculos"
                        className={`mt-6 px-6 py-3 text-center font-bold rounded-lg transition-all duration-300 ${
                            variant === 'cv' 
                            ? 'text-slate-900 bg-[#EAB308] hover:bg-[#FACC15] shadow-[0_0_20px_rgba(234,179,8,0.2)]' 
                            : 'text-white bg-slate-900 hover:bg-slate-800'
                        }`}
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        Criar Currículo Grátis
                    </Link>
                </div>
            </div>
        </>
    );
}
