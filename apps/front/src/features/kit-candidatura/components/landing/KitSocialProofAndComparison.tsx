'use client';

import { XCircle, CheckCircle2, TrendingUp, Users, Award, Star, ArrowRight } from 'lucide-react';

const stats = [
  {
    icon: <Users className="h-5 w-5 text-amber-500" />,
    value: '+48.000',
    label: 'Candidaturas Geradas',
  },
  {
    icon: <Award className="h-5 w-5 text-sky-500" />,
    value: '98.4%',
    label: 'Aprovação em Robôs ATS',
  },
  {
    icon: <TrendingUp className="h-5 w-5 text-emerald-600" />,
    value: '3x Mais',
    label: 'Convites para Entrevistas',
  },
  {
    icon: <Star className="h-5 w-5 text-amber-500 fill-amber-500" />,
    value: '4.9 / 5',
    label: 'Satisfação dos Candidatos',
  },
];

const beforePoints = [
  'Descartado na primeira triagem automatizada da Gupy/Catho por layout incompatível.',
  'Blocos densos e confusos de texto que cansam o recrutador em 6 segundos de leitura.',
  'Falta das palavras-chave exigidas na descrição da vaga.',
  'Sem carta de apresentação ou com mensagens informais improvisadas no WhatsApp.',
];

const afterPoints = [
  'Layout executivo de coluna única homologado para 100% de leitura pelos sistemas ATS.',
  'Estruturação em tópicos objetivos com foco em conquistas, números e responsabilidades.',
  'Terminologia técnica e competências alinhadas exatamente aos requisitos da vaga.',
  'Kit completo pronto: Currículo em Word (.docx) + PDF, Carta formal e Roteiro de Entrevista.',
];

export function KitSocialProofAndComparison() {
  const handleScrollToStart = () => {
    const el = document.getElementById('kit-start');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      const input = document.getElementById('start-email') as HTMLInputElement | null;
      if (input) {
        setTimeout(() => input.focus(), 350);
      }
    }
  };

  return (
    <section id="comparativo" className="relative bg-[#F8FAFC] py-16 md:py-24 px-6 border-b border-slate-200/80">
      <div className="mx-auto max-w-7xl">
        {/* Aragon-Style Stats Bar */}
        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200/90 bg-white p-6 md:p-8 md:grid-cols-4 mb-16 shadow-xs max-w-6xl mx-auto">
          {stats.map((stat, idx) => (
            <div key={idx} className="flex flex-col items-center text-center p-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 border border-slate-200/80 mb-3 shadow-2xs">
                {stat.icon}
              </div>
              <p className="text-2xl font-black text-slate-900 sm:text-3xl font-mono tracking-tight">
                {stat.value}
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-600">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Section Header */}
        <div className="mb-14 text-center max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 px-3.5 py-1 text-xs font-semibold tracking-wide">
            Comparativo de Mercado
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
            A diferença entre ser ignorado ou chamado para a entrevista
          </h2>
          <p className="mt-3 text-sm text-slate-600 md:text-base leading-relaxed">
            Mais de 75% dos currículos enviados no Brasil nunca são lidos por um ser humano porque são barrados pelos filtros automáticos de RH.
          </p>
        </div>

        {/* Before vs After Cards */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 items-stretch max-w-5xl mx-auto">
          {/* Card: Antes (Sem Kit) */}
          <div className="flex flex-col justify-between rounded-2xl border border-rose-200/90 bg-rose-50/40 p-6 md:p-8 shadow-xs">
            <div>
              <div className="flex items-center gap-2.5 mb-6 text-rose-700 font-bold text-sm tracking-wide">
                <XCircle className="h-5 w-5 text-rose-500 shrink-0" />
                <span>Currículo Tradicional Não Otimizado</span>
              </div>

              <ul className="space-y-4">
                {beforePoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-xs leading-relaxed text-slate-700 md:text-sm">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 rounded-xl border border-rose-200 bg-rose-100/60 p-3.5 text-center">
              <p className="text-xs font-semibold text-rose-800">
                ❌ Alta probabilidade de descarte automático pelo sistema de triagem
              </p>
            </div>
          </div>

          {/* Card: Depois (Com Kit Applin) */}
          <div className="relative flex flex-col justify-between rounded-2xl border-2 border-emerald-500/80 bg-emerald-50/30 p-6 md:p-8 shadow-md">
            <div className="absolute -top-3.5 right-6 rounded-full bg-[#f5b700] px-3.5 py-1 text-2xs font-black uppercase text-[#06101e] shadow-sm">
              Padrão Recomendado
            </div>

            <div>
              <div className="flex items-center gap-2.5 mb-6 text-emerald-800 font-bold text-sm tracking-wide">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                <span>Kit Candidatura Profissional Applin</span>
              </div>

              <ul className="space-y-4">
                {afterPoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-xs leading-relaxed text-slate-800 font-medium md:text-sm">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={handleScrollToStart}
                className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 py-3.5 px-4 text-xs md:text-sm font-bold text-white shadow-sm transition-all hover:shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Gerar meu Kit Candidatura Otimizado</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
