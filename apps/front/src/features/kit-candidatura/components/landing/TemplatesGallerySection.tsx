'use client';

import Image from 'next/image';
import { ShieldCheck, Check } from 'lucide-react';

interface TemplateItem {
  id: string;
  name: string;
  tag: string;
  description: string;
  imageSrc: string;
  features: string[];
}

const templatesList: TemplateItem[] = [
  {
    id: 'profissional',
    name: 'Modelo Executivo Profissional',
    tag: 'Mais Indicado para Gestores & Seniores',
    description: 'Design sóbrio com hierarquia clara, ótimo para destacar histórico de liderança e entregas estratégicas.',
    imageSrc: '/modelos/profissional_page-0001.jpg',
    features: [
      'Estrutura de coluna única aceita por robôs ATS',
      'Foco em cargos de gestão e especialidade',
      'Tipografia corporativa legível',
    ],
  },
  {
    id: 'harvard',
    name: 'Modelo Padrão Harvard',
    tag: 'Padrão Internacional',
    description: 'Formatado no estilo clássico acadêmico e corporativo global, focado em objetividade e clareza.',
    imageSrc: '/modelos/havard_page-0001.jpg',
    features: [
      'Padrão reconhecido internacionalmente',
      'Ideal para consultorias e multinacionais',
      'Sem elementos gráficos obstrutivos',
    ],
  },
  {
    id: 'minimalista',
    name: 'Modelo Minimalista',
    tag: 'Elegância & Simplicidade',
    description: 'Apresentação limpa e direta com espaçamento equilibrado, facilitando a leitura rápida pelo recrutador.',
    imageSrc: '/modelos/minimalista_page-0001.jpg',
    features: [
      'Visual moderno sem excessos',
      'Excelente para transição de carreira',
      'Formatado para fácil impressão e envio digital',
    ],
  },
];

export function TemplatesGallerySection() {
  const handleScrollToStart = () => {
    const el = document.getElementById('kit-start');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      const input = document.getElementById('start-email') as HTMLInputElement | null;
      if (input) {
        setTimeout(() => input.focus(), 400);
      }
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-6 my-16">
      <div className="mb-10 max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3.5 py-1 text-xs font-semibold text-slate-700 shadow-2xs mb-3">
          <ShieldCheck className="h-3.5 w-3.5 text-slate-900" />
          <span>Homologados para Triagem Automática (ATS)</span>
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
          Modelos Corporativos Disponíveis no Seu Kit
        </h2>
        <p className="mt-2 text-sm text-slate-600 md:text-base">
          Formatos desenvolvidos para passar sem bloqueios em sistemas como Gupy, Catho, Workday e Kenoby.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {templatesList.map((tpl) => (
          <div
            key={tpl.id}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-all hover:border-slate-400 hover:shadow-md"
          >
            <div>
              {/* Preview da imagem do modelo */}
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <Image
                  src={tpl.imageSrc}
                  alt={tpl.name}
                  fill
                  className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 400px"
                />
              </div>

              <div className="mt-4">
                <span className="inline-block rounded-md bg-slate-100 px-2.5 py-0.5 text-2xs font-bold uppercase tracking-wider text-slate-700">
                  {tpl.tag}
                </span>
                <h3 className="mt-2 text-base font-bold text-slate-900">{tpl.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{tpl.description}</p>

                <ul className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                  {tpl.features.map((feat, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-xs text-slate-700">
                      <Check className="h-3.5 w-3.5 shrink-0 text-slate-900" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 pt-2">
              <button
                type="button"
                onClick={handleScrollToStart}
                className="w-full py-2.5 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-900 hover:text-white cursor-pointer"
              >
                Usar este modelo no meu Kit
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
