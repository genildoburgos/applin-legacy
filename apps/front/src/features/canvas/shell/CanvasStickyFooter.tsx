'use client';

import type { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface CanvasStickyFooterProps {
  label: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  loadingLabel?: ReactNode;
  helper?: ReactNode;
  secondaryAction?: ReactNode;
  className?: string;
}

export default function CanvasStickyFooter({
  label,
  onClick,
  disabled = false,
  loading = false,
  loadingLabel,
  helper,
  secondaryAction,
  className,
}: CanvasStickyFooterProps) {
  return (
    <div
      className={cn(
        'fixed inset-x-0 bottom-0 z-40 border-t border-border/40 bg-background/85 px-4 py-4 shadow-[0_-12px_30px_-5px_rgba(217,154,0,0.06)] backdrop-blur-md',
        className,
      )}
    >
      <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-2">
        <Button
          type="button"
          variant="brand"
          className="min-h-[3.2rem] h-auto w-full rounded-xl px-4 py-2.5 text-center text-[13px] font-bold uppercase tracking-[0.1em] text-zinc-900 shadow-lg shadow-brand/20 transition-all hover:shadow-brand/40 disabled:opacity-50 disabled:shadow-brand/0 dark:text-zinc-950"
          onClick={onClick}
          disabled={disabled || loading}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>{loadingLabel ?? label}</span>
            </span>
          ) : (
            label
          )}
        </Button>
        {helper && (
          <div className="text-center text-[11px] font-medium leading-relaxed text-muted-foreground/80">
            {helper}
          </div>
        )}
        {secondaryAction}
      </div>
    </div>
  );
}
