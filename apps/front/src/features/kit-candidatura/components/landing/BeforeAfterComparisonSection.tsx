'use client';

import Image from 'next/image';
import { XCircle, CheckCircle2 } from 'lucide-react';

interface ComparisonItem {
  before: string;
  after: string;
}

const comparisonList: ComparisonItem[] = [
  {
    before: 'Currículo genérico com blocos densos de texto difíceis de ler.',
    after: 'Estrutura executiva com tópicos focados em conquistas e entregas de valor.',
  },
  {
    before: 'Descartado automaticamente por filtros de triagem dos sistemas ATS.',
    after: 'Terminologia técnica e palavras-chave alinhadas exatamente aos requisitos da vaga.',
  },
  {
    before: 'Sem carta de apresentação ou com mensagens informais improvisadas.',
    after: 'Carta de apresentação formal + roteiro preparado para a entrevista.',
  },
];

export function BeforeAfterComparisonSection() {
  return (
    <section className="mx-auto max-w-7xl px-6 my-16">
      <div className="mb-10 max-w-3xl">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
          A diferença de uma apresentação alinhada ao mercado
        </h2>
        <p className="mt-2 text-sm text-slate-600 md:text-base">
          Veja como o Kit Candidatura eleva o padrão do seu perfil profissional perante recrutadores e robôs de triagem.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 items-stretch">
        {/* Lado Antes */}
        <div className="flex flex-col justify-between rounded-2xl border border-red-200/80 bg-red-50/40 p-6 md:p-8 shadow-2xs">
          <div>
            <div className="flex items-center gap-2 mb-6 text-red-800 font-bold text-sm uppercase tracking-wide">
              <XCircle className="h-5 w-5 text-red-600 shrink-0" />
              <span>Formato Não Otimizado (Reprovado em ATS)</span>
            </div>
            <ul className="space-y-4">
              {comparisonList.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-xs leading-relaxed text-slate-700 md:text-sm">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
                  <span>{item.before}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 rounded-xl border border-red-200 bg-white/80 p-4 text-center">
            <p className="text-xs font-semibold text-red-700">❌ Layout confuso e sem leitura automatizada</p>
          </div>
        </div>

        {/* Lado Depois */}
        <div className="flex flex-col justify-between rounded-2xl border border-emerald-300/80 bg-emerald-50/40 p-6 md:p-8 shadow-2xs">
          <div>
            <div className="flex items-center gap-2 mb-6 text-emerald-900 font-bold text-sm uppercase tracking-wide">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              <span>Kit Candidatura Formatado & Otimizado</span>
            </div>
            <ul className="space-y-4 mb-6">
              {comparisonList.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-xs leading-relaxed text-slate-800 font-medium md:text-sm">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                  <span>{item.after}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Imagem real de preview do modelo executivo */}
          <div className="relative overflow-hidden rounded-xl border border-emerald-200 bg-white shadow-sm">
            <Image
              src="/modelos/profissional_page-0001.jpg"
              alt="Preview do modelo de currículo profissional executivo"
              width={600}
              height={400}
              className="w-full h-48 object-cover object-top transition-transform duration-300 hover:scale-105"
            />
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-900/80 to-transparent p-3 text-center">
              <p className="text-xs font-bold text-white">✓ Modelo Executivo Homologado para Vagas Seniores</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

