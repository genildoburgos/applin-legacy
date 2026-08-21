'use client';

import { Shield, FileCheck, Lock, HelpCircle } from 'lucide-react';
import type { ReactNode } from 'react';

interface GuaranteeItem {
  icon: ReactNode;
  title: string;
  description: string;
}

const guarantees: GuaranteeItem[] = [
  {
    icon: <FileCheck className="h-5 w-5 text-slate-900" />,
    title: 'Formatos Editáveis (.DOCX e .PDF)',
    description: 'Receba seu currículo pronto para envio em PDF e também a versão em Word (.docx) para realizar alterações quando quiser.',
  },
  {
    icon: <Lock className="h-5 w-5 text-slate-900" />,
    title: 'Privacidade de Dados Garantida',
    description: 'Seus dados profissionais são tratados com total confidencialidade e utilizados estritamente para a geração do seu Kit.',
  },
  {
    icon: <Shield className="h-5 w-5 text-slate-900" />,
    title: 'Pagamento Único Sem Assinatura',
    description: 'Sem mensalidades ou cobranças surpresa. Você paga apenas pelo Kit gerado e tem acesso imediato aos materiais.',
  },
];

export function GuaranteesSection() {
  return (
    <section className="mx-auto max-w-7xl px-6 my-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-2xs">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {guarantees.map((item, idx) => (
            <div key={idx} className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                {item.icon}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 md:text-sm">{item.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Linha discreta de suporte */}
        <div className="mt-8 border-t border-slate-100 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-slate-400" />
            <span>Precisa de suporte ou tem dúvidas antes de gerar seu Kit?</span>
          </div>
          <a
            href="https://wa.me/5511999999999?text=Olá,%20gostaria%20de%20tirar%20dúvidas%20sobre%20o%20Kit%20Candidatura"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-slate-800 hover:text-slate-900 hover:underline transition-colors"
          >
            Falar com suporte via WhatsApp &rarr;
          </a>
        </div>
      </div>
    </section>
  );
}
