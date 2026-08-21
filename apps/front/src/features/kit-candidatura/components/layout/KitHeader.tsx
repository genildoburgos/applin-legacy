'use client';

import { FileText } from 'lucide-react';
import Link from 'next/link';

interface KitHeaderProps {
  onCtaClick?: () => void;
}

export function KitHeader({ onCtaClick }: KitHeaderProps) {
  const handleScrollToSection = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCta = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onCtaClick) {
      onCtaClick();
      return;
    }
    const startSection = document.getElementById('kit-start');
    if (startSection) {
      startSection.scrollIntoView({ behavior: 'smooth' });
      const input = document.getElementById('start-email') as HTMLInputElement | null;
      if (input) {
        setTimeout(() => input.focus(), 350);
      }
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#081426]/95 backdrop-blur-md border-b border-white/10 shadow-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand / Logo */}
        <Link
          href="/kitCandidatura"
          className="group flex items-center gap-2.5 transition-opacity hover:opacity-90 cursor-pointer"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f5b700] text-[#06101e] shadow-sm">
            <FileText className="h-5 w-5 fill-current text-[#06101e]" strokeWidth={2.5} />
          </div>
          <span className="text-xl font-black tracking-tight text-white">
            applin
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-300">
          <a
            href="#servicos"
            onClick={handleScrollToSection('servicos')}
            className="transition-colors hover:text-white"
          >
            Currículo
          </a>
          <a
            href="#comparativo"
            onClick={handleScrollToSection('comparativo')}
            className="transition-colors hover:text-white"
          >
            Carreira
          </a>
          <a
            href="#planos"
            onClick={handleScrollToSection('planos')}
            className="transition-colors hover:text-white"
          >
            Emprego
          </a>
        </nav>

        {/* CTA Button */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleCta}
            className="rounded-xl bg-[#f5b700] px-4 py-2 text-xs sm:text-sm font-bold text-[#06101e] shadow-[0_2px_10px_rgba(245,183,0,0.25)] transition-all hover:bg-[#fbbf24] hover:shadow-[0_4px_16px_rgba(245,183,0,0.35)] active:scale-95 cursor-pointer"
          >
            Acessar o Applin
          </button>
        </div>
      </div>
    </header>
  );
}
