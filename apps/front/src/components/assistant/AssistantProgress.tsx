import { useAssistantTranslation } from '@/features/assistant/useAssistantTranslation';
import { cn } from '@/lib/utils';
import { Check, ChevronRight } from 'lucide-react';
import type { AssistantStatus } from '@/features/assistant/assistant.types';

interface AssistantProgressProps {
  status: AssistantStatus;
}

export function AssistantProgress({ status }: AssistantProgressProps) {
  const { t } = useAssistantTranslation();

  const isObjectiveDone = status !== 'selecting-objective';
  const isContextActive = status === 'asking-context';
  const isContextDone = status === 'ready' || status === 'preparing';

  return (
    <div className="flex items-center justify-between gap-1 sm:gap-2 px-4 py-2 border-b border-border/40 bg-muted/20 text-[10px] sm:text-xs font-semibold select-none">
      <div className={cn(
        'flex items-center gap-1 transition-colors duration-200',
        isObjectiveDone ? 'text-emerald-500 font-bold' : 'text-primary'
      )}>
        {isObjectiveDone ? <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> : <span className="h-3.5 w-3.5 flex items-center justify-center rounded-full bg-primary/20 text-[9px] font-bold">1</span>}
        <span>{t('assistant.progress.objective')}</span>
      </div>

      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/35 shrink-0" />

      <div className={cn(
        'flex items-center gap-1 transition-colors duration-200',
        isContextDone ? 'text-emerald-500 font-bold' : (isContextActive ? 'text-primary font-bold' : 'text-muted-foreground/50')
      )}>
        {isContextDone ? <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> : <span className="h-3.5 w-3.5 flex items-center justify-center rounded-full bg-muted/20 text-[9px] font-bold">2</span>}
        <span>{t('assistant.progress.context')}</span>
      </div>

      <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/35 shrink-0" />

      <div className={cn(
        'flex items-center gap-1 transition-colors duration-200',
        status === 'ready' ? 'text-primary font-bold' : 'text-muted-foreground/50'
      )}>
        <span className="h-3.5 w-3.5 flex items-center justify-center rounded-full bg-muted/20 text-[9px] font-bold">3</span>
        <span>{t('assistant.progress.start')}</span>
      </div>
    </div>
  );
}
