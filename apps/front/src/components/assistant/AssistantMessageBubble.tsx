import { useAssistantTranslation } from '@/features/assistant/useAssistantTranslation';
import type { AssistantMessage, AssistantContext } from '@/features/assistant/assistant.types';
import { Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useUtmParams } from '@/hooks/useUtmParams';
import { trackEvent } from '@/lib/analytics';
import { ASSISTANT_FLOWS } from '@/features/assistant/assistant.config';

interface AssistantMessageBubbleProps {
  message: AssistantMessage;
  onAnswerQuestion?: (questionId: string, optionId: string, value: string, labelKey: string) => void;
  showOptions?: boolean;
  status?: string;
  context?: AssistantContext;
  isLast?: boolean;
}

export function AssistantMessageBubble({
  message,
  onAnswerQuestion,
  showOptions = true,
  status,
  context,
  isLast = false,
}: AssistantMessageBubbleProps) {
  const { t } = useAssistantTranslation();
  const { buildCanvasUrl } = useUtmParams();
  const isBot = message.sender === 'bot';

  const isCtaVisible = isBot && status === 'ready' && isLast && context && context.objective;

  let canvasHref = '';
  let ctaLabel = '';

  if (isCtaVisible) {
    const currentObjective = context.objective!;
    const flow = ASSISTANT_FLOWS[currentObjective];
    if (flow) {
      ctaLabel = t(flow.actionKey);
      canvasHref = buildCanvasUrl({
        para: context.persona,
        flow: 'assistant',
      });
    }
  }

  const handleCtaClick = () => {
    if (!context || !context.objective) return;
    trackEvent('assistant_canvas_clicked', {
      assistant_mode: context.sourceMode,
      flow_version: 'v1',
      objective: context.objective,
      persona: context.persona,
      refinement: context.refinement,
    });
  };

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

        {isCtaVisible && canvasHref && (
          <Link
            href={canvasHref}
            onClick={handleCtaClick}
            className="
              mt-3 flex h-11 w-full items-center justify-center gap-2
              rounded-xl bg-gradient-to-r from-primary to-amber-500
              px-4 text-xs font-bold text-primary-foreground
              shadow-md transition-all
              hover:brightness-95 hover:shadow-primary/10
              active:scale-[0.99] duration-150
            "
            suppressHydrationWarning
          >
            <Sparkles className="h-4 w-4 animate-pulse" />
            <span>{ctaLabel}</span>
          </Link>
        )}
      </div>

      <span className="text-[10px] text-muted-foreground/60 mt-1 px-1 font-medium select-none">
        {isBot ? t('assistant.botName') : t('assistant.userName')} • {message.timestamp}
      </span>

      {isBot && showOptions && message.optionsPrompt && onAnswerQuestion && (
        <div className="mt-3 flex flex-col items-end gap-2 w-full animate-in fade-in slide-in-from-bottom-2 duration-300">
          {message.optionsPrompt.options.map((opt) => (
            <button
              key={opt.id}
              onClick={() => onAnswerQuestion(message.optionsPrompt!.questionId, opt.id, opt.value, opt.labelKey)}
              className="
                max-w-[90%] rounded-full border-2 border-primary bg-card/90
                px-4 py-2 text-right text-xs font-bold text-primary
                hover:bg-primary hover:text-primary-foreground
                transition-all duration-200 active:scale-[0.97] shadow-sm cursor-pointer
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
