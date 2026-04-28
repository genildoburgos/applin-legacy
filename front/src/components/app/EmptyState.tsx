'use client';

import { Button } from '@/components/ui/button';
import { Files, PlusCircle, Sparkles } from 'lucide-react';
import Link from 'next/link';

export function EmptyState() {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-500">
      <div className="relative mb-6">
        <div className="absolute -top-2 -right-2 bg-brand text-white p-1.5 rounded-full shadow-lg animate-bounce">
          <Sparkles size={16} />
        </div>
        <div className="rounded-2xl bg-brand/5 p-8 text-brand border border-brand/10">
          <Files size={64} className="opacity-80" />
        </div>
      </div>
      
      <h2 className="mb-2 text-2xl font-bold tracking-tight">Você ainda não gerou nenhum currículo</h2>
      <p className="mb-8 max-w-sm text-muted-foreground text-sm leading-relaxed">
        Otimize seu perfil para cada vaga em segundos e aumente suas chances de ser chamado para entrevistas.
      </p>
      
      <Button asChild size="lg" variant="brand" className="h-12 px-8 font-bold shadow-lg shadow-brand/20 transition-all hover:scale-105 active:scale-95">
        <Link href="/app?state=GENERATING">
          <PlusCircle className="mr-2 h-5 w-5" />
          Criar meu primeiro currículo
        </Link>
      </Button>
    </div>
  );
}

