import RootHeader from '@/components/layout/RootHeader';

interface CanvasHeaderProps {
  progress?: number;
  action?: 'default' | 'exit' | 'new-analysis';
  onExit?: () => void;
  actionLabel?: string;
}

function clampProgress(progress: number): number {
  if (!Number.isFinite(progress)) return 0;
  return Math.min(100, Math.max(0, progress));
}

export default function CanvasHeader({
  progress,
  action = 'default',
  onExit,
  actionLabel,
}: CanvasHeaderProps) {
  const normalizedProgress = progress === undefined ? null : clampProgress(progress);

  if (action === 'default' && normalizedProgress === null) {
    return <RootHeader />;
  }

  return (
    <div className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <RootHeader />
      <div className="border-t border-border/50">
        <div className="container mx-auto flex h-10 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex-1 min-w-0">
            {normalizedProgress !== null && (
              <div
                className="h-2 w-full overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={normalizedProgress}
              >
                <div
                  className="h-full rounded-full bg-brand transition-[width] duration-300"
                  style={{ width: `${normalizedProgress}%` }}
                />
              </div>
            )}
          </div>
          {action !== 'default' && (
            <button
              type="button"
              onClick={onExit}
              className="shrink-0 rounded-md px-2 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/35"
            >
              {actionLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
