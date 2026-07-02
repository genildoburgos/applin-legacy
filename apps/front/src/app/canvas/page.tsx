import type { Metadata } from 'next';
import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import Footer from '@/components/layout/Footer';
import CanvasFlow from '@/components/canvas/CanvasFlow';

export const metadata: Metadata = {
  title: 'Otimize seu Currículo com IA | Applin',
  description: 'Gere um currículo otimizado para ATS em segundos. Cole a vaga, envie seu currículo e receba PDF + DOCX + Relatório de compatibilidade.',
};

export default function CanvasPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 max-w-[1400px] items-center px-4 sm:px-6 lg:px-8">
          <Link href="/" className="group flex items-center gap-2 transition-opacity hover:opacity-90">
            <Logo variant="curriculos" className="h-11 w-52 text-foreground" />
          </Link>
        </div>
      </header>
      <main className="flex-1 container mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8">
        <CanvasFlow />
      </main>
      <Footer hideCTA />
    </div>
  );
}
