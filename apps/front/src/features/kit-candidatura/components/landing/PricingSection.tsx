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
    <section id="planos" className="relative bg-[#F8FAFC] py-18 md:py-24 px-6 border-b border-slate-200/80">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-14 text-center max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 px-3.5 py-1 text-xs font-semibold tracking-wide">
            Investimento Transparente
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
            Escolha o Plano Ideal para a Sua Candidatura
          </h2>
          <p className="mt-3 text-sm text-slate-600 md:text-base leading-relaxed">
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
                className={`relative flex flex-col justify-between rounded-2xl p-7 transition-all duration-300 ${
                  plan.highlighted
                    ? 'border-2 border-slate-900 bg-white ring-2 ring-slate-900/10 shadow-xl scale-[1.02] z-10'
                    : 'border border-slate-200/90 bg-white shadow-xs hover:shadow-md hover:border-slate-300'
                }`}
              >
                {/* Highlight Badge */}
                {plan.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#f5b700] px-4 py-1 text-2xs font-black uppercase text-[#06101e] shadow-sm flex items-center gap-1.5">
                    <Star className="h-3.5 w-3.5 fill-[#06101e] text-[#06101e]" />
                    <span>{plan.badge}</span>
                  </div>
                )}

                <div>
                  <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 min-h-[32px]">
                    {plan.subtitle}
                  </p>

                  <div className="my-6 border-y border-slate-100 py-4">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-4xl font-black text-slate-900 font-mono tracking-tight">
                        {formattedPrice}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">/ pagamento único</span>
                    </div>
                  </div>

                  <ul className="space-y-3">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 md:text-sm">
                        <Check
                          className={`h-4 w-4 shrink-0 mt-0.5 ${
                            plan.highlighted ? 'text-emerald-600' : 'text-slate-600'
                          }`}
                        />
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
                        ? 'bg-[#f5b700] text-[#06101e] hover:bg-[#fbbf24] shadow-md hover:shadow-lg hover:scale-[1.01]'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-900'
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
