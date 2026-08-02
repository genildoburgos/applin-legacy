import { ArrowRight } from 'lucide-react';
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
    <div className="p-4 bg-gradient-to-t from-primary/5 to-transparent border-t border-border/40 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500">
      <Link
        href={canvasHref}
        onClick={handleClick}
        className="
          flex h-12 w-full items-center justify-center gap-2
          rounded-xl bg-primary
          px-5 text-sm font-bold text-primary-foreground
          shadow-lg shadow-primary/25 transition-all
          hover:brightness-95 hover:shadow-primary/35
          active:scale-[0.99] duration-150
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card
        "
        suppressHydrationWarning
      >
        <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
        <span>{ctaLabel}</span>
      </Link>
      <p className="mt-2 text-center text-[11px] leading-snug text-muted-foreground" suppressHydrationWarning>
        {t('assistant.ctaSubtext')}
      </p>
    </div>
  );
}
