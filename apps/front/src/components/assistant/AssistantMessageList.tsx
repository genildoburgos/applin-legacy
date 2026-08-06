import { useRef, useEffect } from 'react';
import type { AssistantMessage, AssistantContext, AssistantObjective } from '@/features/assistant/assistant.types';
import { AssistantMessageBubble } from './AssistantMessageBubble';
import { AssistantQuickReplies } from './AssistantQuickReplies';
import { useAssistantTranslation } from '@/features/assistant/useAssistantTranslation';

interface AssistantMessageListProps {
  messages: AssistantMessage[];
  isTyping: boolean;
  onAnswerQuestion: (questionId: string, optionId: string, value: string, labelKey: string) => void;
  status: string;
  context?: AssistantContext;
  onSelectObjective: (objective: AssistantObjective) => void;
}

export function AssistantMessageList({
  messages,
  isTyping,
  onAnswerQuestion,
  status,
  context,
  onSelectObjective,
}: AssistantMessageListProps) {
  const { t } = useAssistantTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const containerEndRef = useRef<HTMLDivElement>(null);
  const isInitialObjectiveStep = status === 'selecting-objective' && messages.length <= 1 && !isTyping;

  useEffect(() => {
    if (isInitialObjectiveStep) {
      const container = containerRef.current;
      if (container && typeof container.scrollTo === 'function') {
        container.scrollTo({ top: 0, behavior: 'auto' });
      } else if (container) {
        container.scrollTop = 0;
      }
      return;
    }

    const reduceMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    containerEndRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [messages, isTyping, status, isInitialObjectiveStep]);

  return (
    <div
      ref={containerRef}
      className="min-h-0 flex-1 overflow-y-auto bg-muted/5 px-4 py-4 scrollbar-thin sm:px-5"
    >
      <div className="mx-auto flex w-full max-w-[34rem] flex-col gap-4">
      {messages.map((msg, idx) => {
        const isLastBotMsg =
          msg.sender === 'bot' &&
          messages.slice(idx + 1).filter((m) => m.sender === 'bot').length === 0;

        return (
          <AssistantMessageBubble
            key={msg.id}
            message={msg}
            onAnswerQuestion={onAnswerQuestion}
            showOptions={isLastBotMsg && status === 'asking-context'}
            status={status}
            context={context}
            isLast={idx === messages.length - 1}
          />
        );
      })}

      <AssistantQuickReplies
        onSelect={onSelectObjective}
        status={status}
      />

      {isTyping && (
        <div
          role="status"
          aria-label={t('assistant.typingLabel')}
          className="flex flex-col max-w-[85%] mr-auto items-start motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200"
        >
          <div className="bg-muted border border-border/40 rounded-2xl rounded-tl-none px-4 py-3 flex gap-1 items-center">
            <span className="h-2 w-2 rounded-full bg-muted-foreground/45 motion-safe:animate-bounce motion-safe:[animation-delay:-0.3s]" />
            <span className="h-2 w-2 rounded-full bg-muted-foreground/45 motion-safe:animate-bounce motion-safe:[animation-delay:-0.15s]" />
            <span className="h-2 w-2 rounded-full bg-muted-foreground/45 motion-safe:animate-bounce" />
          </div>
        </div>
      )}

      <div ref={containerEndRef} />
      </div>
    </div>
  );
}
