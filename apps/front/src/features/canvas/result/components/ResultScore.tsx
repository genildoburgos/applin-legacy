import type { ResumeAnalysis } from '@/types';

interface ResultTranslate {
  (key: string, options?: Record<string, unknown>): string;
}

interface ResultScoreProps {
  analysis: ResumeAnalysis | null;
  isMockJob: boolean;
  t: ResultTranslate;
}

export function ResultScore({ analysis, isMockJob, t }: ResultScoreProps) {
  return (
    <>
      {isMockJob && (
        <div className="absolute top-4 right-4 inline-flex items-center rounded-full bg-blue-500/10 dark:bg-blue-400/10 px-2 py-0.5 text-[9px] font-semibold text-blue-600 dark:text-blue-400 border border-blue-500/20 dark:border-blue-400/20">
          <span>{t('canvas.mockAnalysisBadge')}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground" suppressHydrationWarning>
          {t('canvas.resultMainTitle')}
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-medium" suppressHydrationWarning>
          {t('canvas.resultStaticSummary')}
        </p>
      </div>

      <div className="border-t border-border/40 pt-4 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70" suppressHydrationWarning>
          {t('canvas.compatibility')}
        </h3>
        <div className="space-y-1">
          <div className="flex items-baseline gap-0.5">
            <span className="text-4xl font-extrabold tracking-tighter text-foreground">
              {analysis?.alignmentScore}
            </span>
            <span className="text-sm font-bold text-muted-foreground/70">/100</span>
          </div>
          <p className="text-xs font-semibold text-muted-foreground">
            {analysis && analysis.alignmentScore >= 75
              ? t('canvas.strongForJob')
              : analysis && analysis.alignmentScore >= 50
                ? t('canvas.goodFit')
                : t('canvas.needsAdjustments')}
          </p>
        </div>
        <div className="h-2 w-full rounded-full bg-muted/50 overflow-hidden">
          <div
            className="h-full rounded-full bg-brand"
            style={{ width: `${analysis?.alignmentScore}%` }}
          />
        </div>
      </div>
    </>
  );
}
