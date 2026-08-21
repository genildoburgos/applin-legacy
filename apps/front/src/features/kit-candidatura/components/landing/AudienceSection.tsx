'use client';

import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

interface AudienceCard {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  imageSrc: string;
}

const audienceList: AudienceCard[] = [
  {
    id: 'clt',
    title: 'Profissionais CLT',
    subtitle: 'Histórico Corporativo Registrado',
    description: 'Ideal para quem já possui trajetória consolidada com carteira assinada e quer destacar entregas e liderança.',
    imageSrc: '/images/canva/experience_clt_formal.png',
  },
  {
    id: 'transicao',
    title: 'Transição de Carreira',
    subtitle: 'Mudança de Área Profissional',
    description: 'Estruturação estratégica para ressaltar competências transferíveis e adaptar o currículo à nova vaga.',
    imageSrc: '/images/canva/status_career_transition.png',
  },
  {
    id: 'retorno',
    title: 'Retorno ao Mercado',
    subtitle: 'Reingresso Profissional',
    description: 'Apresentação positiva de pausas na carreira com foco na atualização e qualificações atuais.',
    imageSrc: '/images/canva/status_returning_market.png',
  },
  {
    id: 'autonomo',
    title: 'Autônomos e Prestadores',
    subtitle: 'Projetos e Serviços Próprios',
    description: 'Tradução da experiência independente para a linguagem corporativa exigida pelos recrutadores.',
    imageSrc: '/images/canva/experience_self_employed.png',
  },
];

export function AudienceSection() {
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
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
          Ideal para a Sua Situação Profissional
        </h2>
        <p className="mt-2 text-sm text-slate-600 md:text-base">
          O Kit Candidatura adapta sua bagagem profissional de acordo com seu momento atual de carreira.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {audienceList.map((audience) => (
          <div
            key={audience.id}
            onClick={handleScrollToStart}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleScrollToStart();
              }
            }}
            className="group cursor-pointer flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition-all hover:border-slate-400 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-slate-900"
          >
            <div>
              <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-slate-100 bg-slate-50 mb-4">
                <Image
                  src={audience.imageSrc}
                  alt={audience.title}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
              </div>

              <span className="text-2xs font-semibold uppercase tracking-wider text-slate-400">
                {audience.subtitle}
              </span>
              <h3 className="mt-1 text-base font-bold text-slate-900 group-hover:text-slate-800">
                {audience.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {audience.description}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-slate-800 group-hover:text-slate-900">
              <span>Gerar para meu perfil</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
