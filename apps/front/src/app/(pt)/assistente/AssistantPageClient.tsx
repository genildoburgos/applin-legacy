'use client';

import { AssistantConversation } from '@/components/assistant/AssistantConversation';
import { Logo } from '@/components/brand/Logo';
import { useUtmParams } from '@/hooks/useUtmParams';
import { trackEvent } from '@/lib/analytics';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function AssistantPageClient() {
  const { buildCanvasUrl } = useUtmParams();

  const handleDirectExit = () => {
    trackEvent('assistant_abandoned', {
      assistant_mode: 'page',
      flow_version: 'v1',
      exit_reason: 'direct_canvas_click',
    });
  };

  const handleClose = () => {
    trackEvent('assistant_abandoned', {
      assistant_mode: 'page',
      flow_version: 'v1',
      exit_reason: 'header_close_click',
    });
    window.location.href = '/';
  };

  return (
    <div className="w-full flex flex-col gap-6 items-center justify-center min-h-[calc(100vh-6rem)] py-2 sm:py-6">
      {/* Brand logo (visible on desktop only) */}
      <div className="hidden sm:flex flex-col items-center gap-2 mb-2 animate-in fade-in slide-in-from-top-4 duration-500">
        <Link href="/" className="transition hover:opacity-90">
          <Logo variant="applin" className="h-10 text-foreground" />
        </Link>
      </div>

      {/* Simulated Phone Viewport Card */}
      <div className="
        w-full h-[100dvh] sm:h-[720px] 
        sm:max-w-[400px] 
        sm:rounded-[36px] 
        sm:border-[8px] sm:border-slate-200/80 dark:sm:border-zinc-800
        sm:shadow-2xl 
        overflow-hidden 
        bg-card 
        flex flex-col 
        relative 
        sm:ring-1 sm:ring-black/5 
        animate-in zoom-in-95 duration-300
      ">
        {/* Simulated Speaker Slot */}
        <div className="hidden sm:flex justify-center items-center h-4 w-full bg-muted/20 border-b border-border/20">
          <div className="w-12 h-1 rounded-full bg-muted-foreground/30" />
        </div>

        <AssistantConversation 
          mode="page" 
          maxContextQuestions={2} 
          onClose={handleClose} 
        />
      </div>

      {/* Direct link to Canvas */}
      <div className="text-center animate-in fade-in duration-700 delay-300">
        <Link
          href={buildCanvasUrl()}
          onClick={handleDirectExit}
          className="
            inline-flex items-center gap-1 text-xs font-semibold
            text-muted-foreground/80 hover:text-foreground transition
            underline underline-offset-4
          "
        >
          <span>Ir direto para o Canvas</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
