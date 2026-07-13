import type { Metadata } from 'next';
import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import Footer from '@/components/layout/Footer';
import CanvasFlow from '@/components/canvas/CanvasFlow';
import RootHeader from '@/components/layout/RootHeader';

export const metadata: Metadata = {
  title: 'Otimize seu Currículo com IA | Applin',
  description: 'Gere um currículo otimizado para ATS em segundos. Cole a vaga, envie seu currículo e receba PDF + DOCX + Relatório de compatibilidade.',
};

export default function CanvasPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <RootHeader />
      <main className="flex-1 container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <CanvasFlow />
      </main>
      <Footer hideCTA />
    </div>
  );
}
