import type { Metadata } from 'next';
import RootHeader from '@/components/layout/RootHeader';
import Footer from '@/components/layout/Footer';
import CanvasFlow from '@/components/canvas/CanvasFlow';

export const metadata: Metadata = {
  title: 'Canvas | Applin',
  description: 'Otimize seu currículo com IA para sua vaga ideal.',
};

export default function CanvasPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <RootHeader />
      <main className="flex-1 container mx-auto max-w-[1400px] px-4 py-24 sm:px-6 lg:px-8">
        <CanvasFlow />
      </main>
      <Footer />
    </div>
  );
}
