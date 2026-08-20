'use client';

import { ChevronDown } from 'lucide-react';

interface FaqItem {
  pergunta: string;
  resposta: string;
}

const faqs: FaqItem[] = [
  {
    pergunta: 'O que é o Kit Candidatura?',
    resposta:
      'É um pacote completo gerado por IA contendo currículo otimizado para ATS, carta de apresentação personalizada, mensagens para recrutadores (WhatsApp e e-mail), roteiro de entrevista com método STAR e checklist de candidatura.',
  },
  {
    pergunta: 'Quanto tempo leva para receber?',
    resposta:
      'Após o pagamento, o kit é gerado automaticamente em poucos minutos e enviado diretamente para o e-mail informado.',
  },
  {
    pergunta: 'Posso editar o currículo depois?',
    resposta:
      'Sim! Você recebe o currículo em PDF e DOCX, permitindo ajustes manuais quando necessário.',
  },
  {
    pergunta: 'Quais formatos recebo?',
    resposta:
      'O currículo é entregue em PDF (pronto para envio) e DOCX (editável). Os demais materiais são enviados em formato texto no e-mail.',
  },
  {
    pergunta: 'O pagamento é único ou recorrente?',
    resposta:
      'É um pagamento único por kit gerado. Não há assinatura nem cobranças recorrentes.',
  },
];

export function FaqSection() {
  return (
    <section className="mx-auto max-w-7xl px-6 my-10 pb-4 md:pb-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="text-3xl font-bold text-brand">
              Perguntas frequentes
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Tire suas dúvidas sobre o Kit Candidatura e como funciona o processo.
            </p>
          </div>

          <div className="grid gap-3">
            {faqs.map((faq) => (
              <details
                key={faq.pergunta}
                className="group rounded-2xl border border-slate-200 bg-slate-50 p-5 open:bg-white"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900">
                  <span>{faq.pergunta}</span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {faq.resposta}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
