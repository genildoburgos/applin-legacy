'use client';

import { computeDiff } from '@/lib/diff';
import { cn } from '@/lib/utils';

interface DiffViewerProps {
  oldValue: string;
  newValue: string;
  className?: string;
}

export function DiffViewer({ oldValue, newValue, className }: DiffViewerProps) {
  const diffParts = computeDiff(oldValue || '', newValue || '');

  return (
    <div className={cn(
      "rounded-lg border border-border/40 bg-muted/20 p-3 text-xs leading-relaxed",
      className
    )}>
      <div className="flex flex-wrap gap-x-0.5">
        {diffParts.map((part, index) => (
          <span
            key={index}
            className={cn(
              part.type === 'added' && "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-medium",
              part.type === 'removed' && "bg-red-500/20 text-red-600 dark:text-red-400 line-through decoration-red-500/50",
              part.type === 'neutral' && "text-muted-foreground/80"
            )}
          >
            {part.value}
          </span>
        ))}
      </div>
    </div>
  );
}
