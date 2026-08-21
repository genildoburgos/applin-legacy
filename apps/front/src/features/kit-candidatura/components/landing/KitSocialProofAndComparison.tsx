'use client';

import { XCircle, CheckCircle2, TrendingUp, Users, Award, Star } from 'lucide-react';

const stats = [
  {
    icon: <Users className="h-5 w-5 text-[#f5b700]" />,
    value: '+48.000',
    label: 'Candidaturas Geradas',
  },
  {
    icon: <Award className="h-5 w-5 text-[#38bdf8]" />,
    value: '98.4%',
    label: 'Aprovação em Robôs ATS',
  },
  {
    icon: <TrendingUp className="h-5 w-5 text-emerald-400" />,
    value: '3x Mais',
    label: 'Convites para Entrevistas',
  },
  {
    icon: <Star className="h-5 w-5 text-[#f5b700] fill-[#f5b700]" />,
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
    <section id="comparativo" className="relative bg-[#081426] py-16 px-6 border-b border-slate-800/80">
      <div className="mx-auto max-w-7xl">
        {/* Aragon-Style Stats Bar */}
        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/10 bg-[#0d1e36]/70 p-6 backdrop-blur-md md:grid-cols-4 md:p-8 mb-16 shadow-xl">
          {stats.map((stat, idx) => (
            <div key={idx} className="flex flex-col items-center text-center p-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 mb-3 border border-white/10">
                {stat.icon}
              </div>
              <p className="text-2xl font-black text-white sm:text-3xl font-mono tracking-tight">
                {stat.value}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-300">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Section Header */}
        <div className="mb-12 text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-[#f5b700]">
            Comparativo de Mercado
          </span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white md:text-4xl">
            A diferença entre ser ignorado ou chamado para a entrevista
          </h2>
          <p className="mt-3 text-sm text-slate-300 md:text-base">
            Mais de 75% dos currículos enviados no Brasil nunca são lidos por um ser humano porque são barrados pelos filtros automáticos de RH.
          </p>
        </div>

        {/* Before vs After Cards */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 items-stretch max-w-5xl mx-auto">
          {/* Card: Antes (Sem Kit) */}
          <div className="flex flex-col justify-between rounded-2xl border border-rose-900/60 bg-[#160b13]/80 p-6 md:p-8 backdrop-blur-md shadow-lg">
            <div>
              <div className="flex items-center gap-2.5 mb-6 text-rose-400 font-bold text-sm tracking-wide">
                <XCircle className="h-5 w-5 text-rose-500 shrink-0" />
                <span>Currículo Tradicional Não Otimizado</span>
              </div>

              <ul className="space-y-4">
                {beforePoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-xs leading-relaxed text-slate-300 md:text-sm">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 rounded-xl border border-rose-900/40 bg-rose-950/40 p-3.5 text-center">
              <p className="text-xs font-semibold text-rose-300">
                ❌ Alta probabilidade de descarte automático pelo sistema de triagem
              </p>
            </div>
          </div>

          {/* Card: Depois (Com Kit Applin) */}
          <div className="relative flex flex-col justify-between rounded-2xl border border-emerald-500/40 bg-[#071c21]/80 p-6 md:p-8 backdrop-blur-md shadow-[0_0_30px_rgba(16,185,129,0.08)]">
            <div className="absolute -top-3.5 right-6 rounded-full bg-[#f5b700] px-3.5 py-1 text-2xs font-black uppercase text-[#06101e] shadow-md">
              Padrão Recomendado
            </div>

            <div>
              <div className="flex items-center gap-2.5 mb-6 text-emerald-400 font-bold text-sm tracking-wide">
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                <span>Kit Candidatura Profissional Applin</span>
              </div>

              <ul className="space-y-4">
                {afterPoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-xs leading-relaxed text-slate-200 font-medium md:text-sm">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={handleScrollToStart}
                className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 px-4 text-xs md:text-sm font-bold text-[#06101e] shadow-md transition-all hover:brightness-110 cursor-pointer"
              >
                Gerar meu Kit Candidatura Otimizado &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
