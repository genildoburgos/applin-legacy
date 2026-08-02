import { useAssistantTranslation } from '@/features/assistant/useAssistantTranslation';
import type { AssistantObjective } from '@/features/assistant/assistant.types';
import { ASSISTANT_FLOWS } from '@/features/assistant/assistant.config';

interface AssistantQuickRepliesProps {
  onSelect: (objective: AssistantObjective) => void;
  status: string;
}

export function AssistantQuickReplies({ onSelect, status }: AssistantQuickRepliesProps) {
  const { t } = useAssistantTranslation();

  if (status !== 'selecting-objective') return null;

  const objectives = Object.keys(ASSISTANT_FLOWS) as AssistantObjective[];

  return (
    <div className="p-4 pt-2 flex flex-col gap-2 border-t border-border/40 bg-card/40 animate-in fade-in duration-300">
      <p className="text-[11px] text-muted-foreground/80 font-bold uppercase tracking-wider px-1" suppressHydrationWarning>
        {t('assistant.quickOptionsLabel')}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {objectives.map((key) => {
          const flow = ASSISTANT_FLOWS[key];
          return (
            <button
              key={key}
              onClick={() => onSelect(key)}
              className="
                w-full text-left rounded-xl border border-border bg-card/65
                px-4 py-2.5 text-xs sm:text-sm font-semibold text-foreground
                hover:bg-primary/5 hover:border-primary/45 hover:text-primary
                transition active:scale-[0.98] duration-150 cursor-pointer
              "
              suppressHydrationWarning
            >
              {t(flow.initialOptionKey)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
