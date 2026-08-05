'use client';

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { ChevronLeft, ChevronRight, Lock, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ResumeEditorSection<T extends string = string> = {
  id: T;
  label: string;
  icon?: LucideIcon;
  locked?: boolean;
};

interface ResumeEditorTabsProps<T extends string = string> {
  sections: ResumeEditorSection<T>[];
  activeSection: T;
  onSectionChange: (section: T) => void;
  onLockedSectionClick?: (section: T) => void;
  className?: string;
}

export default function ResumeEditorTabs<T extends string = string>({
  sections,
  activeSection,
  onSectionChange,
  onLockedSectionClick,
  className,
}: ResumeEditorTabsProps<T>) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragStateRef = useRef<{ startX: number; startLeft: number; moved: boolean } | null>(null);
  const suppressClickRef = useRef(false);

  const updateScrollState = () => {
    const node = viewportRef.current;
    if (!node) return;
    const maxLeft = node.scrollWidth - node.clientWidth;
    setCanScrollLeft(node.scrollLeft > 2);
    setCanScrollRight(node.scrollLeft < maxLeft - 2);
  };

  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;

    const onScroll = () => updateScrollState();
    const onWheel = (event: WheelEvent) => {
      const canScrollHorizontally = node.scrollWidth > node.clientWidth;
      if (!canScrollHorizontally) return;

      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (delta === 0) return;

      event.preventDefault();
      node.scrollLeft += delta;
    };

    updateScrollState();
    node.addEventListener('scroll', onScroll, { passive: true });
    node.addEventListener('wheel', onWheel, { passive: false });

    if (typeof ResizeObserver === 'undefined') {
      return () => {
        node.removeEventListener('scroll', onScroll);
        node.removeEventListener('wheel', onWheel);
      };
    }

    const observer = new ResizeObserver(updateScrollState);
    observer.observe(node);

    return () => {
      node.removeEventListener('scroll', onScroll);
      node.removeEventListener('wheel', onWheel);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;

    const activeButton = node.querySelector<HTMLButtonElement>(`button[data-section-id="${activeSection}"]`);
    if (!activeButton) return;
    activeButton.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [activeSection]);

  const scrollByAmount = (amount: number) => {
    const node = viewportRef.current;
    if (!node) return;
    node.scrollBy({ left: amount, behavior: 'smooth' });
  };

  const handleMouseDown = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const node = viewportRef.current;
    if (!node || node.scrollWidth <= node.clientWidth) return;

    dragStateRef.current = { startX: event.clientX, startLeft: node.scrollLeft, moved: false };
    setIsDragging(true);
  };

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const node = viewportRef.current;
      const drag = dragStateRef.current;
      if (!node || !drag) return;

      const deltaX = event.clientX - drag.startX;
      if (Math.abs(deltaX) > 3) {
        drag.moved = true;
      }
      node.scrollLeft = drag.startLeft - deltaX;
    };

    const handleMouseUp = () => {
      const drag = dragStateRef.current;
      if (!drag) return;

      if (drag.moved) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 120);
      }

      dragStateRef.current = null;
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  return (
    <div className={cn('flex items-center gap-1', className)}>
      <button
        type="button"
        onClick={() => scrollByAmount(-220)}
        disabled={!canScrollLeft}
        className={cn(
          'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border/60 bg-background/40 text-muted-foreground transition-colors',
          canScrollLeft ? 'hover:bg-muted/40 hover:text-foreground' : 'cursor-default opacity-0 pointer-events-none'
        )}
        aria-label="Rolar seções para a esquerda"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
      </button>

      <div
        ref={viewportRef}
        onMouseDown={handleMouseDown}
        className={cn(
          'no-scrollbar flex-1 overflow-x-auto',
          isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
        )}
      >
        <div className="inline-flex min-w-max items-center gap-1" role="tablist" aria-orientation="horizontal">
          {sections.map((section) => {
            const Icon = section.icon;
            const isActive = activeSection === section.id;
            const isLocked = section.locked === true;

            return (
              <button
                key={section.id}
                type="button"
                role="tab"
                data-section-id={section.id}
                aria-selected={isActive}
                aria-disabled={isLocked}
                onClick={() => {
                  if (suppressClickRef.current) return;
                  if (isLocked) {
                    onLockedSectionClick?.(section.id);
                    return;
                  }
                  onSectionChange(section.id);
                }}
                className={cn(
                  'inline-flex items-center gap-2 rounded-md px-3 py-2 text-left transition-all',
                  isLocked
                    ? 'text-muted-foreground/60 ring-1 ring-border/40 hover:bg-muted/30 hover:text-foreground'
                    : isActive
                    ? 'bg-brand/12 text-brand ring-1 ring-brand/30'
                    : 'text-muted-foreground hover:bg-muted/40 hover:text-foreground'
                )}
              >
                {Icon ? <Icon className={cn('h-3.5 w-3.5 shrink-0', isActive ? 'opacity-100' : 'opacity-75')} /> : null}
                <span className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-wide">{section.label}</span>
                {isLocked ? <Lock className="h-3 w-3 shrink-0 opacity-70" /> : null}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={() => scrollByAmount(220)}
        disabled={!canScrollRight}
        className={cn(
          'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border/60 bg-background/40 text-muted-foreground transition-colors',
          canScrollRight ? 'hover:bg-muted/40 hover:text-foreground' : 'cursor-default opacity-0 pointer-events-none'
        )}
        aria-label="Rolar seções para a direita"
      >
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
