'use client';

import { FileText, Target, MailCheck, UserCheck, ArrowRight, Check } from 'lucide-react';
import type { ReactNode } from 'react';

interface ServiceCard {
  id: string;
  badge: string;
  badgeColor: string;
  icon: ReactNode;
  title: string;
  description: string;
  deliverables: string[];
}

const services: ServiceCard[] = [
  {
    id: 'curriculo',
    badge: 'Formatos Word (.docx) + PDF',
    badgeColor: 'border-amber-200/80 bg-amber-50 text-amber-800',
    icon: <FileText className="h-6 w-6 text-amber-600" />,
    title: 'Currículo Profissional ATS',
    description: 'Reestruturado com inteligência artificial para leitura perfeita nos sistemas Gupy, Catho, Workday e Kenoby.',
    deliverables: [
      'Currículo revisado e organizado por inteligência artificial',
      '3 modelos corporativos aceitos por recrutadores',
      'Entregue em PDF + DOCX (Word 100% editável)',
      'Estrutura com foco em resultados e competências',
    ],
  },
  {
    id: 'alinhamento',
    badge: 'Otimização para a Vaga',
    badgeColor: 'border-sky-200/80 bg-sky-50 text-sky-800',
    icon: <Target className="h-6 w-6 text-sky-600" />,
    title: 'Alinhamento Direcionado à Vaga',
    description: 'Análise detalhada do seu histórico contra os requisitos da vaga para destacar as palavras-chave certas.',
    deliverables: [
      'Currículo adaptado aos requisitos específicos da vaga',
      'Inclusão estratégica de termos técnicos e competências',
      'Relatório de compatibilidade e pontos de atenção',
      'Maior aderência no ranking de candidatos',
    ],
  },
  {
    id: 'recrutador',
    badge: 'Carta + WhatsApp + E-mail',
    badgeColor: 'border-emerald-200/80 bg-emerald-50 text-emerald-800',
    icon: <MailCheck className="h-6 w-6 text-emerald-600" />,
    title: 'Kit de Contato com Recrutadores',
    description: 'Mensagens formais e estratégicas prontas para envio, transmitindo credibilidade imediata ao gestor da vaga.',
    deliverables: [
      'Carta de apresentação formal personalizada',
      'Mensagem objetiva pronta para envio no WhatsApp',
      'Assunto e corpo de e-mail formal formatado',
      'Abordagem executiva para gestores de contratação',
    ],
  },
  {
    id: 'entrevista',
    badge: 'Simulação & Roteiro',
    badgeColor: 'border-purple-200/80 bg-purple-50 text-purple-800',
    icon: <UserCheck className="h-6 w-6 text-purple-600" />,
    title: 'Preparatório para a Entrevista',
    description: 'Orientações práticas e simulação para você responder com segurança e autoridade na conversa com o RH.',
    deliverables: [
      'Perguntas mais prováveis para o seu cargo e área',
      'Respostas fundamentadas no método STAR (Resultados)',
      'Antecipação de dúvidas e possíveis objeções',
      'Roteiro de apresentação pessoal (Pitch de 60 segundos)',
    ],
  },
];

export function KitServicesGrid() {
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
    <section id="servicos" className="relative bg-white py-18 md:py-24 px-6 border-b border-slate-200/80">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-14 text-center max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 px-3.5 py-1 text-xs font-semibold tracking-wide">
            Entregáveis do Kit
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
            Tudo o que você precisa para conquistar seu próximo emprego
          </h2>
          <p className="mt-3 text-sm text-slate-600 md:text-base leading-relaxed">
            Materiais prontos para você se candidatar com segurança, passar na triagem e se destacar na entrevista.
          </p>
        </div>

        {/* 2x2 Services Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 max-w-6xl mx-auto">
          {services.map((service) => (
            <div
              key={service.id}
              onClick={handleScrollToStart}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleScrollToStart();
                }
              }}
              className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 md:p-8 shadow-xs transition-all duration-300 hover:border-slate-300 hover:shadow-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <div>
                {/* Top icon and badge */}
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 border border-slate-200/80 transition-colors group-hover:bg-amber-50 group-hover:border-amber-200">
                    {service.icon}
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-2xs font-bold tracking-wide ${service.badgeColor}`}>
                    {service.badge}
                  </span>
                </div>

                {/* Title and Description */}
                <h3 className="text-xl font-bold text-slate-900 transition-colors group-hover:text-amber-600">
                  {service.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 md:text-sm">
                  {service.description}
                </p>

                {/* Deliverables List */}
                <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
                  {service.deliverables.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 md:text-sm">
                      <Check className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Card Action Link */}
              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-bold text-slate-900 group-hover:text-amber-600 transition-colors">
                <span>Gerar meu Kit com este serviço</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1.5" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
