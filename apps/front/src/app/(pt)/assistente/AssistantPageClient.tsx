'use client';

import { AssistantConversation } from '@/components/assistant/AssistantConversation';
import { Logo } from '@/components/brand/Logo';
import Link from 'next/link';

export default function AssistantPageClient() {
  const handleClose = () => {
    window.location.href = '/';
  };

  return (
    <div className="w-full flex flex-col gap-5 items-center justify-center min-h-[100dvh] sm:min-h-[calc(100vh-6rem)] bg-gradient-to-b from-background via-primary/5 to-background sm:px-6 sm:py-6">
      <div className="hidden sm:flex flex-col items-center gap-2 mb-2 animate-in fade-in slide-in-from-top-4 duration-500">
        <Link
          href="/"
          className="transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-lg"
        >
          <Logo variant="applin" className="h-10 text-foreground" />
        </Link>
      </div>

      <div className="
        w-full h-[100dvh]
        sm:h-[min(760px,calc(100dvh-48px))]
        sm:max-w-[500px]
        sm:rounded-[22px]
        sm:border sm:border-border/80
        sm:shadow-2xl sm:shadow-black/10
        overflow-hidden 
        bg-card 
        flex flex-col 
        relative 
        sm:ring-1 sm:ring-black/5
        animate-in zoom-in-95 duration-300
      ">
        <AssistantConversation 
          mode="page" 
          maxContextQuestions={2} 
          onClose={handleClose} 
        />
      </div>
    </div>
  );
}
