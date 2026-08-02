import { useAssistantTranslation } from '@/features/assistant/useAssistantTranslation';
import type { AssistantMessage } from '@/features/assistant/assistant.types';

interface AssistantMessageBubbleProps {
  message: AssistantMessage;
  onAnswerQuestion?: (questionId: string, optionId: string, value: string, labelKey: string) => void;
  showOptions?: boolean;
}

export function AssistantMessageBubble({ message, onAnswerQuestion, showOptions = true }: AssistantMessageBubbleProps) {
  const { t } = useAssistantTranslation();
  const isBot = message.sender === 'bot';

  return (
    <div
      className={`flex flex-col max-w-[85%] animate-in fade-in slide-in-from-bottom-2 duration-200 ${
        isBot ? 'mr-auto items-start' : 'ml-auto items-end'
      }`}
    >
      <div
        className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isBot
            ? 'bg-muted text-foreground rounded-tl-none border border-border/40'
            : 'bg-primary text-primary-foreground rounded-tr-none'
        }`}
      >
        <p suppressHydrationWarning>{message.text}</p>
      </div>

      <span className="text-[10px] text-muted-foreground/60 mt-1 px-1 font-medium">
        {isBot ? t('assistant.botName') : t('assistant.userName')} • {message.timestamp}
      </span>

      {isBot && showOptions && message.optionsPrompt && onAnswerQuestion && (
        <div className="mt-3 w-full flex flex-col gap-2">
          <p className="px-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/75" suppressHydrationWarning>
            {t('assistant.followUpsLabel')}
          </p>
          {message.optionsPrompt.options.map((opt) => (
            <button
              key={opt.id}
              onClick={() => onAnswerQuestion(message.optionsPrompt!.questionId, opt.id, opt.value, opt.labelKey)}
              className="
                w-full rounded-xl border border-border bg-card/75
                px-3 py-2 text-left text-xs font-semibold text-foreground
                transition hover:border-primary/45 hover:bg-primary/5 hover:text-primary
                active:scale-[0.98] cursor-pointer
              "
              suppressHydrationWarning
            >
              {t(opt.labelKey)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
