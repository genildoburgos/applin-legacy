'use client';

import { useState } from 'react';
import { ChevronDown, Shield, FileCheck, Zap, MessageCircle, ArrowRight } from 'lucide-react';

interface FaqItem {
  pergunta: string;
  resposta: string;
}

const faqs: FaqItem[] = [
  {
    pergunta: 'O que está incluso no Kit Candidatura?',
    resposta:
      'O Kit inclui seu currículo reestruturado e formatado por inteligência artificial (nos formatos PDF e DOCX Word editável), carta de apresentação personalizada para a vaga, mensagens formais prontas para WhatsApp e e-mail com recrutadores, além de roteiro de preparação para a entrevista.',
  },
  {
    pergunta: 'Consigo editar o currículo no Microsoft Word depois?',
    resposta:
      'Sim! Além do arquivo PDF pronto para envio, você recebe o arquivo original em formato Word (.docx), permitindo alterar, adicionar ou atualizar suas informações a qualquer momento sem custos adicionais.',
  },
  {
    pergunta: 'Como funciona a compatibilidade com a Gupy, Catho e outros robôs ATS?',
    resposta:
      'O documento é gerado no padrão corporativo de coluna única e tipografia padronizada, sem tabelas complexas ou imagens que travam os leitores automáticos. Isso garante que sua experiência seja lida e pontuada com precisão pelos algoritmos de triagem.',
  },
  {
    pergunta: 'Meus dados profissionais estão seguros?',
    resposta:
      'Totalmente. Suas informações são confidenciais e utilizadas estritamente para a geração do seu Kit. Não compartilhamos nem vendemos seus dados para terceiros.',
  },
  {
    pergunta: 'O pagamento é único ou existe alguma assinatura mensal?',
    resposta:
      'É um pagamento único e transparente por cada Kit gerado. Você não paga mensalidades, assinaturas recorrentes ou taxas de cancelamento.',
  },
];

const guarantees = [
  {
    icon: <FileCheck className="h-5 w-5 text-amber-500" />,
    title: 'Word (.docx) + PDF',
    description: 'Arquivos 100% editáveis no seu computador ou celular.',
  },
  {
    icon: <Shield className="h-5 w-5 text-emerald-600" />,
    title: 'Privacidade Total',
    description: 'Seus dados são confidenciais e protegidos por criptografia.',
  },
  {
    icon: <Zap className="h-5 w-5 text-sky-500" />,
    title: 'Entrega Imediata',
    description: 'Receba seus materiais diretamente no seu e-mail.',
  },
];

export function KitFaqAndGuarantees() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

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

  const toggleFaq = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section id="duvidas" className="relative bg-white py-18 md:py-24 px-6">
      <div className="mx-auto max-w-7xl">
        {/* 3 Trust Pillars */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 mb-16 max-w-6xl mx-auto">
          {guarantees.map((item, idx) => (
            <div
              key={idx}
              className="flex items-start gap-4 rounded-2xl border border-slate-200/90 bg-slate-50/60 p-6 shadow-xs hover:shadow-md transition-all"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                {item.icon}
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 md:text-sm">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="rounded-3xl border border-slate-200/90 bg-[#F8FAFC] p-6 md:p-10 shadow-xs mb-16 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 px-3.5 py-1 text-xs font-semibold tracking-wide">
                Tire suas dúvidas
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">
                Perguntas Frequentes
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Tudo o que você precisa saber sobre formatos, compatibilidade ATS, entrega e segurança.
              </p>

              {/* WhatsApp Support Card */}
              <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <p className="text-xs font-semibold text-emerald-900 flex items-center gap-2">
                  <MessageCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                  Ainda possui alguma dúvida específica?
                </p>
                <a
                  href="https://wa.me/5511999999999?text=Olá,%20gostaria%20de%20tirar%20dúvidas%20sobre%20o%20Kit%20Candidatura"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline transition-colors"
                >
                  <span>Falar com o suporte no WhatsApp</span>
                  <ArrowRight className="h-3 w-3" />
                </a>
              </div>
            </div>

            {/* Accordion List */}
            <div className="space-y-3">
              {faqs.map((faq, idx) => {
                const isOpen = openIdx === idx;
                return (
                  <div
                    key={idx}
                    className={`rounded-xl border transition-all ${
                      isOpen
                        ? 'border-slate-300 bg-slate-50/80 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(idx)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 p-4 text-left text-sm font-bold text-slate-900 focus:outline-none"
                    >
                      <span>{faq.pergunta}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-amber-600' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 text-xs leading-relaxed text-slate-600 md:text-sm animate-in fade-in duration-150">
                        {faq.resposta}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Aragon-Style Bottom Dark CTA Box */}
        <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-[#081426] via-[#0d1e36] to-[#06101e] p-8 md:p-12 text-center shadow-2xl text-white max-w-6xl mx-auto">
          <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-96 h-40 bg-[#f5b700]/20 blur-3xl rounded-full" />

          <span className="relative text-xs font-bold uppercase tracking-widest text-[#f5b700]">
            Comece Agora Mesmo
          </span>
          <h3 className="relative mt-2 text-2xl font-extrabold text-white md:text-4xl">
            Pronto para transformar suas chances de contratação?
          </h3>
          <p className="relative mx-auto mt-3 max-w-xl text-sm text-slate-300 md:text-base">
            Gere seu Kit de Candidatura com currículo nos modelos aceitos por robôs e recrutadores. Sem complicação e com entrega rápida.
          </p>

          <div className="relative mt-8 flex justify-center">
            <button
              type="button"
              onClick={handleScrollToStart}
              className="rounded-xl bg-[#f5b700] px-8 py-4 text-sm md:text-base font-bold text-[#06101e] shadow-[0_0_25px_rgba(245,183,0,0.35)] transition-all hover:bg-[#fbbf24] hover:shadow-[0_0_35px_rgba(245,183,0,0.5)] hover:scale-[1.02] active:scale-95 flex items-center gap-2 cursor-pointer"
            >
              <span>Criar meu Kit de Candidatura</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
