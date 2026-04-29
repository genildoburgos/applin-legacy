'use client';

import { Button } from '@/components/ui/button';
import { Files, PlusCircle, Sparkles, PlayCircle } from 'lucide-react';
import Link from 'next/link';

export function EmptyState() {
  return (
    <div className="flex min-h-[500px] flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-500 py-12 px-4">
      <div className="relative mb-8">
        <div className="absolute -top-2 -right-2 bg-brand text-white p-2 rounded-full shadow-lg animate-bounce z-10">
          <Sparkles size={18} />
        </div>
        <div className="rounded-3xl bg-brand/5 p-10 text-brand border border-brand/10 shadow-inner">
          <Files size={72} className="opacity-80" />
        </div>
      </div>
      
      <h2 className="mb-3 text-3xl font-bold tracking-tight">Você ainda não tem currículos</h2>
      <p className="mb-10 max-w-md text-muted-foreground text-base leading-relaxed">
        Otimize seu perfil para cada vaga em segundos. Nossos usuários aumentam em média 3x a taxa de convites para entrevistas.
      </p>
      
      <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
        <Button asChild size="lg" variant="brand" className="h-14 px-8 font-bold shadow-xl shadow-brand/20 transition-all hover:scale-[1.02] active:scale-[0.98] flex-1">
          <Link href="/app?state=GENERATING">
            <PlusCircle className="mr-2 h-5 w-5" />
            Criar meu primeiro currículo
          </Link>
        </Button>
        
        <Button asChild size="lg" variant="outline" className="h-14 px-8 font-bold border-brand/20 hover:border-brand/40 flex-1">
          <Link href="/#how-it-works">
            <PlayCircle className="mr-2 h-5 w-5 text-brand" />
            Ver como funciona
          </Link>
        </Button>
      </div>
    </div>
  );
}
