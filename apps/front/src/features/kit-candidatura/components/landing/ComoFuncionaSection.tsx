'use client';

import { Upload, Sparkles, CreditCard, CheckCircle2 } from 'lucide-react';
import type { ReactNode } from 'react';

interface FaseCard {
  title: string;
  description: string;
  icon: ReactNode;
}

const fases: FaseCard[] = [
  {
    title: 'Envie seu currículo',
    description: 'Faça upload do seu currículo atual em PDF ou DOCX, ou cole o texto diretamente.',
    icon: <Upload className="h-10 w-10 text-brand" />,
  },
  {
    title: 'IA analisa e otimiza',
    description: 'Nossa inteligência artificial analisa seu currículo e a vaga, gerando materiais otimizados para ATS.',
    icon: <Sparkles className="h-10 w-10 text-brand" />,
  },
  {
    title: 'Pague e receba o Kit',
    description: 'Pagamento único e seguro via Pix ou cartão. Você recebe o kit completo no seu e-mail.',
    icon: <CreditCard className="h-10 w-10 text-brand" />,
  },
  {
    title: 'Candidatura pronta',
    description: 'Currículo, carta de apresentação, mensagens para recrutadores e roteiro de entrevista — tudo pronto.',
    icon: <CheckCircle2 className="h-10 w-10 text-brand" />,
  },
];

export function ComoFuncionaSection() {
  return (
    <section className="mx-auto max-w-7xl px-6 my-10">
      <div className="mb-8 max-w-3xl">
        <h2 className="text-3xl font-bold text-brand md:text-4xl">
          Como funciona
        </h2>
        <p className="mt-4 text-sm text-slate-600 md:text-base">
          Em 4 passos simples, você terá todos os materiais necessários para uma candidatura profissional e competitiva.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {fases.map((fase) => (
          <article
            key={fase.title}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-4">{fase.icon}</div>
            <p className="font-semibold text-slate-900">{fase.title}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">{fase.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
