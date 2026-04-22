"use client";

import React, { useState } from 'react';
import Link from 'next/link';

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

    const navLinks = [
        { name: 'Como funciona', href: '/#como-funciona' },
        { name: 'Modelos', href: '/#modelos' },
        { name: 'Preços', href: '/#precos' },
        { name: 'Perguntas frequentes', href: '/#faq' },
    ];

    return (
        <header className="sticky top-0 z-50 bg-[#040D1B]/95 backdrop-blur-md border-b border-slate-800">
            <div className="container mx-auto px-6 lg:px-8 max-w-7xl h-20 flex items-center justify-between">

                {/* Logo */}
                <Link href="/" className="flex items-center">
                    <img
                        src="/applin/applin-vertical-logo.png"
                        alt="Applin Logo"
                        className="h-10 md:h-12 object-contain"
                    />
                </Link>

                {/* Desktop Nav */}
                <nav className="hidden md:flex items-center gap-8">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className="text-sm font-medium text-slate-300 hover:text-white hover:text-indigo-400 transition-colors duration-200"
                        >
                            {link.name}
                        </Link>
                    ))}

                    <Link
                        href="/login"
                        className="ml-2 px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-full transition-all duration-300 transform hover:scale-105 shadow-[0_0_15px_rgba(79,70,229,0.25)]"
                    >
                        Fazer Login
                    </Link>
                </nav>

                {/* Mobile Menu Button */}
                <button
                    className="md:hidden p-2 text-slate-300 hover:text-white transition-colors"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    aria-label="Abrir menu"
                >
                    {mobileMenuOpen ? <XIcon className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
                </button>

            </div>

            {/* Mobile Nav Drawer */}
            <div
                className={`md:hidden absolute top-full left-0 right-0 bg-[#040D1B] border-b border-slate-800 shadow-2xl overflow-hidden transition-all duration-300 ease-in-out ${mobileMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                    }`}
            >
                <div className="flex flex-col px-6 py-4 space-y-4">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className="text-slate-300 hover:text-white font-medium py-2 border-b border-slate-800/50 transition-colors"
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            {link.name}
                        </Link>
                    ))}
                    <Link
                        href="/login"
                        className="mt-4 px-5 py-3 text-center text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        Fazer Login
                    </Link>
                </div>
            </div>
        </header>
    );
}
