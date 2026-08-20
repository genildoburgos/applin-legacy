'use client';

import { Sparkles } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="bg-gradient-to-br from-slate-50 to-white px-6 py-16 md:py-24">
      <div className="mx-auto max-w-7xl text-center">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/5 px-4 py-1.5 text-sm font-medium text-brand">
          <Sparkles className="h-4 w-4" />
          Kit Candidatura com IA
        </div>

        <h1 className="mt-6 text-3xl font-bold text-brand md:text-5xl">
          Seu currículo otimizado e materiais
          <br className="hidden sm:block" />
          <span className="text-foreground">para a candidatura perfeita</span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground md:text-lg">
          Gere um currículo alinhado ao ATS, carta de apresentação, mensagens para recrutadores
          e roteiro de entrevista — tudo com inteligência artificial, em minutos.
        </p>
      </div>
    </section>
  );
}
