import { Sparkles } from 'lucide-react';
import { useAssistantTranslation } from '@/features/assistant/useAssistantTranslation';
import Link from 'next/link';
import { useUtmParams } from '@/hooks/useUtmParams';
import { trackEvent } from '@/lib/analytics';
import { ASSISTANT_FLOWS } from '@/features/assistant/assistant.config';
import type { AssistantContext } from '@/features/assistant/assistant.types';

interface AssistantCanvasCtaProps {
  context: AssistantContext;
  status: string;
}

export function AssistantCanvasCta({ context, status }: AssistantCanvasCtaProps) {
  const { t } = useAssistantTranslation();
  const { buildCanvasUrl } = useUtmParams();

  if (status !== 'ready') return null;

  const currentObjective = context.objective;
  if (!currentObjective) return null;

  const flow = ASSISTANT_FLOWS[currentObjective];
  if (!flow) return null;

  const ctaLabel = t(flow.actionKey);
  const canvasHref = buildCanvasUrl({
    para: context.persona,
    flow: 'assistant',
  });

  const handleClick = () => {
    trackEvent('assistant_canvas_clicked', {
      assistant_mode: context.sourceMode,
      flow_version: 'v1',
      objective: currentObjective,
      persona: context.persona,
      refinement: context.refinement,
    });
  };

  return (
    <div className="p-4 bg-gradient-to-t from-primary/5 to-transparent border-t border-border/40 animate-in fade-in duration-500">
      <Link
        href={canvasHref}
        onClick={handleClick}
        className="
          flex h-12 w-full items-center justify-center gap-2
          rounded-xl bg-gradient-to-r from-primary to-amber-500
          px-5 text-sm font-bold text-primary-foreground
          shadow-lg shadow-primary/25 transition-all
          hover:brightness-95 hover:shadow-primary/35
          active:scale-[0.99] duration-150
        "
        suppressHydrationWarning
      >
        <Sparkles className="h-4.5 w-4.5 animate-pulse" />
        <span>{ctaLabel}</span>
      </Link>
    </div>
  );
}
