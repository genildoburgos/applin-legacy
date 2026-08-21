'use client';

import { Check, Star, ArrowRight } from 'lucide-react';
import { formatPlanPrice, type PlanId } from '@/lib/billing';

interface PlanCard {
  id: PlanId;
  name: string;
  subtitle: string;
  badge?: string;
  highlighted?: boolean;
  features: string[];
  ctaLabel: string;
}

const plans: PlanCard[] = [
  {
    id: 'CURRICULUM_PRO',
    name: 'Currículo Pro',
    subtitle: 'Revisão, formatação executiva e modelos ATS.',
    features: [
      'Currículo profissional estruturado com IA',
      '3 modelos executivos compatíveis com ATS',
      'Entregue em PDF + DOCX (Word editável)',
      'Edição e histórico salvos na sua conta',
    ],
    ctaLabel: 'Selecionar Currículo Pro',
  },
  {
    id: 'APPLICATION_KIT',
    name: 'Candidatura para Vaga',
    subtitle: 'O pacote completo recomendado para acelerar chamadas.',
    badge: 'Mais Escolhido / Recomendado',
    highlighted: true,
    features: [
      'Tudo do plano Currículo Pro, +:',
      'Currículo direcionado para os requisitos da vaga',
      'Inclusão e análise de palavras-chave ATS',
      'Carta de apresentação formal personalizada',
      'Mensagem executiva pronta para WhatsApp',
      'Texto pronto de abordagem por e-mail',
    ],
    ctaLabel: 'Quero este plano (Recomendado)',
  },
  {
    id: 'INTERVIEW_KIT',
    name: 'Candidatura + Entrevista',
    subtitle: 'Preparação completa para se destacar perante o gestor.',
    features: [
      'Tudo do plano Candidatura para Vaga, +:',
      'Perguntas prováveis para o cargo e setor',
      'Respostas sugeridas fundamentadas em resultados',
      'Antecipação de objeções e pontos fortes',
      'Roteiro de apresentação pessoal (Pitch 60s)',
    ],
    ctaLabel: 'Selecionar Candidatura + Entrevista',
  },
];

export function PricingSection() {
  const handleSelectPlan = () => {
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
    <section id="planos" className="relative bg-[#081426] py-18 px-6 border-b border-slate-800/80">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-14 text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-[#f5b700]">
            Investimento Transparente
          </span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white md:text-4xl">
            Escolha o Plano Ideal para a Sua Candidatura
          </h2>
          <p className="mt-3 text-sm text-slate-300 md:text-base">
            Pagamento único via Pix ou Cartão. Sem contratos, sem renovação automática e sem assinaturas escondidas.
          </p>
        </div>

        {/* 3 Pricing Cards Grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:items-stretch max-w-6xl mx-auto">
          {plans.map((plan) => {
            const formattedPrice = formatPlanPrice(plan.id, 'BR', 'pt-BR');

            return (
              <div
                key={plan.id}
                className={`relative flex flex-col justify-between rounded-2xl border p-7 backdrop-blur-xl transition-all duration-300 ${
                  plan.highlighted
                    ? 'border-[#f5b700] bg-[#0d1e36] ring-1 ring-[#f5b700] shadow-[0_0_40px_rgba(245,183,0,0.18)] scale-[1.03] z-10'
                    : 'border-white/10 bg-[#0d1e36]/60 hover:border-white/20'
                }`}
              >
                {/* Highlight Badge */}
                {plan.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#f5b700] px-4 py-1 text-2xs font-black uppercase text-[#06101e] shadow-md flex items-center gap-1.5">
                    <Star className="h-3.5 w-3.5 fill-[#06101e] text-[#06101e]" />
                    <span>{plan.badge}</span>
                  </div>
                )}

                <div>
                  <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300 min-h-[32px]">
                    {plan.subtitle}
                  </p>

                  <div className="my-6 border-y border-white/10 py-4">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-4xl font-black text-white font-mono tracking-tight">
                        {formattedPrice}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">/ pagamento único</span>
                    </div>
                  </div>

                  <ul className="space-y-3">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-200 md:text-sm">
                        <Check className="h-4 w-4 shrink-0 text-[#f5b700] mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-4">
                  <button
                    type="button"
                    onClick={handleSelectPlan}
                    className={`w-full py-3.5 px-4 rounded-xl font-bold text-xs md:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      plan.highlighted
                        ? 'bg-[#f5b700] text-[#06101e] hover:bg-[#fbbf24] shadow-[0_0_20px_rgba(245,183,0,0.3)] hover:scale-[1.02]'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    <span>{plan.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
