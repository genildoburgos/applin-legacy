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
    <div className="flex flex-col items-end gap-2 w-full mt-2 px-1 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-200">
      <p className="text-[9px] text-muted-foreground/60 font-bold uppercase tracking-wider select-none mb-1" suppressHydrationWarning>
        {t('assistant.quickOptionsLabel')}
      </p>
      {objectives.map((key) => {
        const flow = ASSISTANT_FLOWS[key];
        return (
          <button
            key={key}
            type="button"
            data-assistant-quick-reply="true"
            onClick={() => onSelect(key)}
            className="
              max-w-[90%] rounded-full border-2 border-primary bg-card/90
              px-4 py-2 text-right text-xs sm:text-sm font-bold text-primary
              hover:bg-primary hover:text-primary-foreground
              transition-all duration-200 active:scale-[0.97] shadow-sm cursor-pointer
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card
            "
            suppressHydrationWarning
          >
            {t(flow.initialOptionKey)}
          </button>
        );
      })}
    </div>
  );
}
