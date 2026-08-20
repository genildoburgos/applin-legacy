'use client';

import { ChevronDown } from 'lucide-react';

interface FaqItem {
  pergunta: string;
  resposta: string;
}

const faqs: FaqItem[] = [
  {
    pergunta: 'O que está incluso no Kit Candidatura?',
    resposta:
      'O Kit inclui seu currículo reestruturado e formatado (em PDF e DOCX editável), uma carta de apresentação personalizada para a vaga, mensagens de abordagem para recrutadores e um roteiro preparatório para entrevistas.',
  },
  {
    pergunta: 'Consigo editar o currículo no Microsoft Word depois?',
    resposta:
      'Sim. Além do PDF final pronto para envio, você recebe o arquivo original em formato .docx, permitindo realizar qualquer ajuste manual futuro diretamente no Word.',
  },
  {
    pergunta: 'Como funciona a compatibilidade com robôs ATS (Gupy, Catho, Workday)?',
    resposta:
      'O documento é gerado em layout limpo de coluna única, sem tabelas ou elementos gráficos que bloqueiam os leitores automáticos, garantindo que suas qualificações sejam lidas e pontuadas corretamente.',
  },
  {
    pergunta: 'Meus dados profissionais estão seguros?',
    resposta:
      'Totalmente. Suas informações são processadas de forma confidencial e protegida, utilizadas estritamente para a montagem dos seus documentos de candidatura.',
  },
  {
    pergunta: 'O pagamento é único ou há alguma assinatura mensal?',
    resposta:
      'Trata-se de um pagamento único por Kit gerado via Pix ou Cartão. Não há nenhuma taxa de assinatura, fidelidade ou cobrança recorrente.',
  },
];

export function FaqSection() {
  return (
    <section className="mx-auto max-w-7xl px-6 my-12 pb-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-2xs">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
              Perguntas frequentes
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Esclarecimentos sobre formatos, compatibilidade e privacidade dos seus dados.
            </p>
          </div>

          <div className="grid gap-3">
            {faqs.map((faq) => (
              <details
                key={faq.pergunta}
                className="group rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition-colors open:bg-white open:shadow-2xs"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-900">
                  <span>{faq.pergunta}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 md:text-sm">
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

