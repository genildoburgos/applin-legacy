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
    badgeColor: 'border-[#f5b700]/30 bg-[#f5b700]/10 text-[#f5b700]',
    icon: <FileText className="h-6 w-6 text-[#f5b700]" />,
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
    badgeColor: 'border-[#38bdf8]/30 bg-[#38bdf8]/10 text-[#38bdf8]',
    icon: <Target className="h-6 w-6 text-[#38bdf8]" />,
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
    badgeColor: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    icon: <MailCheck className="h-6 w-6 text-emerald-400" />,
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
    badgeColor: 'border-purple-400/30 bg-purple-400/10 text-purple-300',
    icon: <UserCheck className="h-6 w-6 text-purple-300" />,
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
    <section id="servicos" className="relative bg-[#06101e] py-18 px-6 border-b border-slate-800/80">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-14 text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-[#f5b700]">
            Entregáveis do Kit
          </span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white md:text-4xl">
            Tudo o que você precisa para conquistar seu próximo emprego
          </h2>
          <p className="mt-3 text-sm text-slate-300 md:text-base">
            Materiais prontos para você se candidatar com segurança, passar na triagem e se destacar na entrevista.
          </p>
        </div>

        {/* 2x2 Services Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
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
              className="group relative flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0d1e36]/70 p-6 md:p-8 backdrop-blur-md transition-all duration-300 hover:border-[#f5b700]/40 hover:bg-[#0d1e36]/90 hover:shadow-[0_0_30px_rgba(245,183,0,0.12)] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#f5b700]"
            >
              <div>
                {/* Top icon and badge */}
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 border border-white/10 transition-colors group-hover:bg-[#f5b700]/15 group-hover:border-[#f5b700]/30">
                    {service.icon}
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-2xs font-bold tracking-wide ${service.badgeColor}`}>
                    {service.badge}
                  </span>
                </div>

                {/* Title and Description */}
                <h3 className="text-xl font-bold text-white transition-colors group-hover:text-[#f5b700]">
                  {service.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300 md:text-sm">
                  {service.description}
                </p>

                {/* Deliverables List */}
                <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
                  {service.deliverables.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-200 md:text-sm">
                      <Check className="h-4 w-4 shrink-0 text-[#f5b700] mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Card Action Link */}
              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs font-bold text-[#f5b700]">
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
