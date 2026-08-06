import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Lock, TrendingUp } from 'lucide-react';
import type { Variants } from 'framer-motion';
import type { ResumeAnalysis } from '@/types';
import {
  buildBlockedReportRows,
  normalizeResultReport,
} from '@/features/canvas/result/result-data';

interface ResultTranslate {
  (key: string, options?: Record<string, unknown>): string;
}

interface ResultReportProps {
  analysis: ResumeAnalysis | null;
  improvementsRevealed: boolean;
  keywordsRevealed: boolean;
  mobileDetailsClassName: string;
  previewData: Record<string, unknown> | null;
  sectionVariants: Variants;
  t: ResultTranslate;
  onLockedFeatureClick: () => void;
}

function SkeletonImprovements() {
  return (
    <div className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft space-y-4 animate-pulse">
      <div className="h-5 w-40 rounded bg-muted/60 mb-2" />
      <div className="flex items-start gap-3">
        <div className="h-4 w-4 rounded-full bg-muted/60 mt-0.5 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-2/3 rounded bg-muted/60" />
          <div className="h-3 w-5/6 rounded bg-muted/60" />
        </div>
      </div>
      <div className="flex items-center gap-2 pt-2">
        <div className="h-3.5 w-44 rounded bg-muted/60" />
      </div>
    </div>
  );
}

function SkeletonKeywords() {
  return (
    <div className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft animate-pulse">
      <div className="h-5 w-44 rounded bg-muted/60 mb-4" />
      <div className="flex flex-wrap gap-2">
        <div className="h-7 w-20 rounded-lg bg-muted/60" />
        <div className="h-7 w-24 rounded-lg bg-muted/60" />
        <div className="h-7 w-16 rounded-lg bg-muted/60" />
        <div className="h-7 w-28 rounded-lg bg-muted/60" />
      </div>
    </div>
  );
}

function SkeletonReport() {
  return (
    <div className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft space-y-4 animate-pulse">
      <div className="h-5 w-32 rounded bg-muted/60 mb-2" />
      <div className="h-7 w-full rounded-xl bg-muted/30 border border-border/20" />
      <div className="flex items-start gap-3 rounded-xl border border-border/10 bg-muted/10 px-4 py-2">
        <div className="h-4 w-4 rounded-full bg-muted/60 mt-0.5 shrink-0" />
        <div className="flex-1 h-4 rounded bg-muted/60" />
      </div>
      <div className="flex items-center gap-2">
        <div className="h-3.5 w-48 rounded bg-muted/60" />
      </div>
    </div>
  );
}

export function ResultReport({
  analysis,
  improvementsRevealed,
  keywordsRevealed,
  mobileDetailsClassName,
  previewData,
  sectionVariants,
  t,
  onLockedFeatureClick,
}: ResultReportProps) {
  const report = normalizeResultReport(analysis, previewData);
  const blockedRows = buildBlockedReportRows(report, analysis, t).filter((row) => row.show);

  return (
    <div id="analysis-section" className={`order-3 lg:order-none ${mobileDetailsClassName}`}>
      <motion.div
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft"
      >
        <div className="mb-4 space-y-1">
          <h3 className="text-base font-bold tracking-tight text-foreground">
            {t('canvas.compatibilityReport', { defaultValue: 'Relatório de compatibilidade' })}
          </h3>
          <p className="text-xs font-medium leading-relaxed text-muted-foreground/80">
            {t('canvas.compatibilityReportDesc', { defaultValue: 'Entenda o que foi melhorado e quais pontos seguem bloqueados no relatório completo.' })}
          </p>
        </div>

        <div id="improvements-section" className="space-y-5">
          <AnimatePresence mode="wait">
            {!improvementsRevealed ? (
              <motion.div key="skeleton-improvements" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <SkeletonImprovements />
              </motion.div>
            ) : (
              <motion.section key="real-improvements" variants={sectionVariants} initial="hidden" animate="visible">
                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground">
                  <TrendingUp size={16} className="text-brand shrink-0" />
                  {t('canvas.whatImproved')}
                </h4>
                <div className="space-y-4">
                  {analysis?.improvements.map((improvement, index) => {
                    const isBlocked = index > 0;
                    return (
                      <div
                        key={index}
                        className={
                          (index > 0 ? 'border-t border-border/10 pt-3 ' : '') +
                          'flex items-start justify-between gap-3' +
                          (isBlocked ? ' cursor-pointer select-none' : '')
                        }
                        onClick={isBlocked ? onLockedFeatureClick : undefined}
                      >
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          {isBlocked ? (
                            <Lock size={14} className="text-muted-foreground/60 shrink-0 mt-0.5" />
                          ) : (
                            <CheckCircle2 size={14} className="text-green-500 shrink-0 mt-0.5" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-foreground">
                              {t(improvement.title, { defaultValue: improvement.title, keySeparator: false, nsSeparator: false })}
                            </p>
                            <p className={`mt-0.5 text-xs text-muted-foreground leading-relaxed ${isBlocked ? 'blur-[4px] opacity-40 select-none' : ''}`}>
                              {t(improvement.description, { defaultValue: improvement.description, keySeparator: false, nsSeparator: false })}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-5 border-t border-border/10 pt-5">
          <AnimatePresence mode="wait">
            {!keywordsRevealed ? (
              <motion.div key="skeleton-keywords" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <SkeletonKeywords />
              </motion.div>
            ) : (
              <motion.section key="real-keywords" variants={sectionVariants} initial="hidden" animate="visible">
                <h4 className="mb-3 text-sm font-semibold tracking-tight text-foreground">{t('canvas.keywordsIncorporated')}</h4>
                {report.keywords.visibleKeywords.length === 0 ? (
                  <p className="text-xs text-muted-foreground">{t('canvas.noKeywordsFound')}</p>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {report.keywords.visibleKeywords.map((keyword, index) => (
                        <span
                          key={`${keyword}-${index}`}
                          className="inline-flex items-center rounded-lg border border-border bg-muted/50 px-3 py-1 text-xs font-semibold text-foreground"
                        >
                          {keyword}
                        </span>
                      ))}
                      {report.keywords.remainingCount > 0 && (
                        <span
                          className="inline-flex items-center gap-1.5 rounded-lg bg-surface-hover/50 px-3 py-1 text-[11px] font-medium text-muted-foreground/70 border border-transparent cursor-pointer hover:bg-brand/10 hover:text-brand hover:border-brand/30 transition-colors"
                          onClick={onLockedFeatureClick}
                        >
                          <Lock size={10} />
                          {t('canvas.blockedKeywords', { count: report.keywords.remainingCount })}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      {t('canvas.keywordsInReport', { count: report.keywords.allKeywords.length })}
                    </p>
                  </div>
                )}
              </motion.section>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-5 border-t border-border/10 pt-5">
          <AnimatePresence mode="wait">
            {!keywordsRevealed ? (
              <motion.div key="skeleton-report" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <SkeletonReport />
              </motion.div>
            ) : (
              <motion.section key="real-report" variants={sectionVariants} initial="hidden" animate="visible">
                <h4 className="text-sm font-semibold tracking-tight text-foreground mb-1 flex items-center gap-2">
                  <Lock size={15} className="text-muted-foreground/60 shrink-0" />
                  {t('canvas.fullReport')}
                </h4>

              <p className="text-xs text-muted-foreground/80 font-medium mb-3 leading-relaxed" suppressHydrationWarning>
                {t('canvas.fullReportAuxiliary')}
              </p>

              {analysis && (
                <div className="mb-3 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs font-semibold text-amber-700 dark:text-amber-400">
                  {t('canvas.blockedReport', { count: report.totalBlockedCount })}
                </div>
              )}

              {analysis && analysis.strengths.length > 0 && (
                <div className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-green-500/15 bg-green-500/5 px-4 py-2">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <CheckCircle2 size={14} className="text-green-500 shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground leading-relaxed">{analysis.strengths[0]}</p>
                    </div>
                  </div>
                  <span className="bg-green-500/10 text-green-600 dark:text-green-400 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0 mt-0.5">
                    {t('canvas.visible', { defaultValue: 'VISÍVEL' })}
                  </span>
                </div>
              )}

              {blockedRows.length > 0 && (
                <div className="space-y-3 mt-4">
                  {blockedRows.map((row, index) => (
                    <div key={`${row.text}-${index}`} className="border-t border-border/10 pt-3">
                      <div
                        className="flex items-center gap-2.5 cursor-pointer group"
                        onClick={onLockedFeatureClick}
                      >
                        <Lock size={12} className="text-muted-foreground/40 shrink-0 group-hover:text-brand/70 transition-colors" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
                            {row.text}
                          </p>
                          <p className="text-[10px] text-muted-foreground/50 mt-0.5">
                            {t('canvas.unlockToSeeDetails')}
                          </p>
                        </div>
                        <span className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground/70 shrink-0 ml-auto">
                          <Lock size={10} /> Pro
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
