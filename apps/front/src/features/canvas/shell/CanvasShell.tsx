import type { ReactNode } from 'react';
import CanvasFooter from '@/components/canvas/CanvasFooter';
import { cn } from '@/lib/utils';
import CanvasHeader from './CanvasHeader';

interface CanvasShellProps {
  children: ReactNode;
  contentClassName?: string;
}

export default function CanvasShell({ children, contentClassName }: CanvasShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <CanvasHeader />
      <main
        className={cn(
          'flex-1 container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8',
          contentClassName,
        )}
      >
        {children}
      </main>
      <CanvasFooter />
    </div>
  );
}
