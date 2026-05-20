'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ResumeAnalysis } from '@/types';
import { 
  CheckCircle2, 
  Sparkles, 
  ArrowRight, 
  BarChart3, 
  Download,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface PostGenerationSuccessModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  analysis: ResumeAnalysis | null;
  onReview: () => void;
  onViewAnalysis: () => void;
  onDownload: () => void;
  isExporting?: boolean;
}

function ScoreRing({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 32;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const getScoreColor = (s: number) => {
    if (s >= 75) return 'text-emerald-500';
    if (s >= 50) return 'text-amber-500';
    return 'text-red-500';
  };

  return (
    <div className="flex items-center justify-center">
      <div className="relative h-20 w-20 shrink-0">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="32" fill="none" stroke="currentColor" strokeWidth="6" className="text-border/40" />
          <motion.circle
            cx="40" cy="40" r="32" fill="none" stroke="currentColor" strokeWidth="6"
            strokeLinecap="round"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
            strokeDasharray={circumference}
            className={cn(getScoreColor(score))}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn('text-xl font-black leading-none', getScoreColor(score))}>{score}%</span>
          <span className="text-[8px] font-bold uppercase tracking-wider text-muted-foreground opacity-60">ATS</span>
        </div>
      </div>
    </div>
  );
}

export function PostGenerationSuccessModal({
  open,
  onOpenChange,
  analysis,
  onReview,
  onViewAnalysis,
  onDownload,
  isExporting = false,
}: PostGenerationSuccessModalProps) {
  if (!analysis) return null;

  const improvementsCount = analysis.improvements?.length || 0;
  const strengthsCount = analysis.strengths?.length || 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[440px] gap-0 overflow-hidden p-0 sm:rounded-2xl">
        <div className="relative overflow-hidden bg-gradient-to-br from-brand/15 via-background to-background px-6 pb-8 pt-10">
          {/* Decorative background sparkles */}
          <div className="absolute -right-4 -top-4 opacity-10">
            <Sparkles size={120} className="text-brand" />
          </div>

          <DialogHeader className="relative z-10 flex flex-col items-center text-center">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", damping: 15, stiffness: 200 }}
              className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/10 text-brand shadow-inner"
            >
              <CheckCircle2 size={32} />
            </motion.div>
            
            <DialogTitle className="text-2xl font-black tracking-tight text-foreground">
              Currículo Otimizado!
            </DialogTitle>
            <p className="mt-1.5 text-sm font-medium text-muted-foreground">
              A IA terminou de adaptar seu perfil para a vaga.
            </p>
          </DialogHeader>

          <div className="mt-8 flex items-center justify-center gap-8 rounded-2xl border border-border/50 bg-surface/50 p-6 backdrop-blur-sm">
            <ScoreRing score={analysis.alignmentScore} />
            
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-brand/10 text-brand">
                  <Sparkles size={14} />
                </div>
                <span className="text-xs font-bold text-foreground/90">
                  +{improvementsCount} melhorias aplicadas
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
                  <CheckCircle2 size={14} />
                </div>
                <span className="text-xs font-bold text-foreground/90">
                  +{strengthsCount} keywords encontradas
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Button
              variant="brand"
              size="lg"
              onClick={onReview}
              className="h-12 w-full font-bold shadow-lg shadow-brand/20"
            >
              Revisar alterações
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            
            <Button
              variant="outline"
              size="lg"
              onClick={onViewAnalysis}
              className="h-12 w-full border-border/60 bg-surface/50 font-bold hover:bg-surface"
            >
              <BarChart3 className="mr-2 h-4 w-4" />
              Análise completa
            </Button>
          </div>

          <div className="mt-6 flex items-center justify-center border-t border-border/40 pt-6">
            <button
              type="button"
              onClick={onDownload}
              disabled={isExporting}
              className="group inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
            >
              {isExporting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Download size={16} className="opacity-60 group-hover:opacity-100" />
              )}
              Baixar PDF agora
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
