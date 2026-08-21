'use client';

import Image from 'next/image';
import { ShieldCheck } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="border-b border-slate-200/80 bg-slate-50/50 px-6 py-12 md:py-16">
      <div className="mx-auto max-w-7xl grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
        {/* Left Column: Text & Value Proposition */}
        <div className="flex flex-col items-start text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3.5 py-1 text-xs font-semibold tracking-wide text-slate-700 shadow-2xs">
            <ShieldCheck className="h-3.5 w-3.5 text-slate-900 shrink-0" />
            <span>Formatado no Padrão Aceito por Empresas e Robôs ATS</span>
          </div>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 md:text-5xl md:leading-tight">
            Kit de Candidatura Profissional
            <br />
            <span className="text-slate-700">Currículo, Carta & Preparação</span>
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 md:text-lg">
            Transforme sua trajetória em materiais de alto impacto. Gere um currículo adaptado para filtros automatizados e receba a documentação completa pronta para envio.
          </p>
        </div>

        {/* Right Column: Hero Banner Image */}
        <div className="relative flex justify-center lg:justify-end">
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl max-w-lg w-full">
            <Image
              src="/images/canva/checkout_kit_banner.png"
              alt="Kit Candidatura Applin — Currículo e Materiais"
              width={600}
              height={400}
              priority
              className="w-full h-auto object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}


