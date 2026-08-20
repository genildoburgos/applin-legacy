'use client';

import Image from 'next/image';
import { FileText, Target, MailCheck, UserCheck, ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';

interface ServiceModule {
  id: string;
  icon: ReactNode;
  badge: string;
  title: string;
  description: string;
  deliverables: string[];
  previewImage?: string;
  previewAlt?: string;
}

const serviceModules: ServiceModule[] = [
  {
    id: 'curriculo-ats',
    icon: <FileText className="h-6 w-6 text-slate-800" />,
    badge: 'Incluído no Plano R$19',
    title: 'Currículo Profissional ATS',
    description: 'Otimizado com inteligência artificial para aprovação nos robôs de triagem e formatado no padrão corporativo.',
    deliverables: [
      'Currículo revisado e organizado por IA',
      '3 modelos profissionais compatíveis com ATS',
      'Arquivos entregues em PDF + DOCX editável',
      'Histórico e edições salvos no aplicativo',
    ],
    previewImage: '/images/produto/edicao.png',
    previewAlt: 'Tela de edição do currículo no Applin',
  },
  {
    id: 'candidatura-vaga',
    icon: <Target className="h-6 w-6 text-slate-800" />,
    badge: 'Recomendado (Plano R$37)',
    title: 'Alinhamento Direcionado para a Vaga',
    description: 'Análise detalhada do seu perfil contra os requisitos da vaga para destacar suas experiências certas.',
    deliverables: [
      'Currículo adaptado à descrição da vaga',
      'Relatório de compatibilidade e palavras-chave',
      'Análise de pontos fortes e de atenção',
      'Incluso tudo do pacote Currículo Pro',
    ],
    previewImage: '/images/produto/analise.png',
    previewAlt: 'Relatório de análise e compatibilidade ATS',
  },
  {
    id: 'contato-recrutador',
    icon: <MailCheck className="h-6 w-6 text-slate-800" />,
    badge: 'Incluído no Plano R$37',
    title: 'Kit de Contato com Recrutadores',
    description: 'Mensagens formais e estratégicas prontas para envio, transmitindo profissionalismo imediato.',
    deliverables: [
      'Carta de apresentação personalizada',
      'Mensagem direta para envio no WhatsApp',
      'Assunto e texto formatado para e-mail formal',
      'Abordagem objetiva para gestores de vaga',
    ],
  },
  {
    id: 'prep-entrevista',
    icon: <UserCheck className="h-6 w-6 text-slate-800" />,
    badge: 'Exclusivo no Plano R$67',
    title: 'Preparatório Completo para Entrevista',
    description: 'Simulação e orientações para você se apresentar com segurança perante os entrevistadores.',
    deliverables: [
      'Perguntas mais prováveis para o seu cargo/vaga',
      'Respostas sugeridas fundamentadas',
      'Antecipação de objeções e pontos de atenção',
      'Roteiro de apresentação pessoal (30s e 60s)',
    ],
  },
];

export function ServicesSection() {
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
    <section className="mx-auto max-w-7xl px-6 my-14">
      <div className="mb-10 max-w-3xl">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
          Módulos e Serviços do Kit Candidatura
        </h2>
        <p className="mt-2 text-sm text-slate-600 md:text-base">
          Clique em qualquer módulo para iniciar a geração do seu Kit com o seu e-mail.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {serviceModules.map((modulo) => (
          <div
            key={modulo.id}
            onClick={handleScrollToStart}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleScrollToStart();
              }
            }}
            className="group relative cursor-pointer flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-2xs transition-all hover:border-slate-400 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-slate-900"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 transition-colors group-hover:bg-slate-900 group-hover:text-white">
                  {modulo.icon}
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  {modulo.badge}
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-900 group-hover:text-slate-800 transition-colors">
                {modulo.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 md:text-sm">
                {modulo.description}
              </p>

              {modulo.previewImage && (
                <div className="my-4 overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
                  <Image
                    src={modulo.previewImage}
                    alt={modulo.previewAlt || modulo.title}
                    width={500}
                    height={200}
                    className="w-full h-32 object-cover object-top transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              )}

              <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                {modulo.deliverables.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-xs text-slate-700 md:text-sm">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-slate-800 group-hover:text-slate-900">
              <span>Gerar este serviço agora</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

