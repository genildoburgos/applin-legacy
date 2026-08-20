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
    name: 'Plano 1 — Currículo Pro',
    subtitle: 'Âncora essencial para revisão e formatação rápida.',
    features: [
      'Currículo profissional revisado e organizado com IA',
      '3 modelos profissionais compatíveis com ATS',
      'Entregue em PDF + DOCX editável no Word',
      'Edição e histórico salvos no aplicativo',
    ],
    ctaLabel: 'Selecionar Currículo Pro',
  },
  {
    id: 'APPLICATION_KIT',
    name: 'Plano 2 — Candidatura para Vaga',
    subtitle: 'O plano recomendado para aumentar suas chances de entrevista.',
    badge: 'Mais Escolhido / Recomendado',
    highlighted: true,
    features: [
      'Tudo do pacote Currículo Pro, +:',
      'Currículo adaptado para a vaga escolhida',
      'Relatório de compatibilidade e palavras-chave',
      'Análise de pontos fortes e pontos que merecem atenção',
      'Carta de apresentação personalizada',
      'Mensagem pronta para enviar no WhatsApp',
      'Assunto e texto formatado de e-mail para o recrutador',
    ],
    ctaLabel: 'Quero este plano (Recomendado)',
  },
  {
    id: 'INTERVIEW_KIT',
    name: 'Plano 3 — Candidatura + Entrevista',
    subtitle: 'Preparação completa para se destacar nas entrevistas.',
    features: [
      'Tudo do plano Candidatura para Vaga, +:',
      'Perguntas prováveis para essa vaga/entrevista',
      'Respostas sugeridas e bem fundamentadas',
      'Pontos fortes e possíveis objeções a antecipar',
      'Roteiro de apresentação pessoal (pitch de 30s e 60s)',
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
        setTimeout(() => input.focus(), 400);
      }
    }
  };

  return (
    <section id="planos" className="mx-auto max-w-7xl px-6 my-16">
      <div className="mb-12 text-center max-w-3xl mx-auto">
        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
          Escolha o Plano Ideal para a Sua Candidatura
        </h2>
        <p className="mt-3 text-base text-slate-600">
          Pagamento único e seguro. Sem assinaturas ou taxas recorrentes.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:items-stretch">
        {plans.map((plan) => {
          const formattedPrice = formatPlanPrice(plan.id, 'BR', 'pt-BR');

          return (
            <div
              key={plan.id}
              className={`relative flex flex-col justify-between rounded-2xl border bg-white p-7 shadow-2xs transition-all ${
                plan.highlighted
                  ? 'border-slate-900 ring-2 ring-slate-900 shadow-xl scale-[1.02]'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-1 text-xs font-bold text-white shadow-sm flex items-center gap-1.5">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span>{plan.badge}</span>
                </div>
              )}

              <div>
                <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{plan.subtitle}</p>

                <div className="my-6 border-y border-slate-100 py-4">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-slate-900">{formattedPrice}</span>
                    <span className="text-xs text-slate-500 font-medium">/ pagamento único</span>
                  </div>
                </div>

                <ul className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 md:text-sm">
                      <Check className="h-4 w-4 shrink-0 text-slate-900 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-4">
                <button
                  type="button"
                  onClick={handleSelectPlan}
                  className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    plan.highlighted
                      ? 'bg-slate-900 text-white hover:bg-slate-800 shadow-md'
                      : 'bg-slate-100 text-slate-900 hover:bg-slate-200'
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
    </section>
  );
}
