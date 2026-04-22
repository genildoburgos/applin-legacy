import Image from "next/image";
import Link from "next/link";

export default function PrecosSection() {
  return (
    <div className="max-w-[90%] md:max-w-[1200px] mx-auto mb-[200px] md:mb-[200px]">
      <div className="relative flex flex-col bg-[#F8FAFC] rounded-[25px] md:rounded-[50px] h-[1200px] md:h-[700px] text-center p-5 md:p-10 border border-slate-200">
        <h2 className="font-bold text-2xl md:text-4xl text-slate-900">
          Temos o plano ideal <br />
          pensado para você!
        </h2>
        <p className="mt-2 mb-4 text-slate-600">
          Somos um serviço pré-pago, com cancelamento sem burocracia e sem
          aquele contrato <br className="hidden md:block" />
          chato de fidelidade. Nosso objetivo é ver você crescer, sem amarras
        </p>
        <div className="flex justify-center md:gap-6">
          <div className="flex flex-col md:flex-row gap-2 items-center">
            <div className="relative w-[20px] h-[18px]">
              <Image
                src="/landing-page/ic-heart.svg"
                fill
                alt="Ícone de Coração"
                className="object-cover object-left"
              />
            </div>
            <span className="text-[#EAB308] text-sm font-medium">
              Isso mesmo, teste Grátis
            </span>
          </div>
          <div className="flex flex-col md:flex-row gap-2 items-center mx-4">
            <div className="relative w-[20px] h-[18px]">
              <Image
                src="/landing-page/ic-card.svg"
                fill
                alt="Ícone de Cartão"
                className="object-cover object-left"
              />
            </div>
            <span className="text-[#EAB308] text-sm font-medium">
              Não pedimos cartão de crédito
            </span>
          </div>
          <div className="flex flex-col md:flex-row gap-2 items-center">
            <div className="relative w-[20px] h-[18px]">
              <Image
                src="/landing-page/ic-calendar.svg"
                fill
                alt="Ícone de Calendário"
                className="object-cover object-left"
              />
            </div>
            <span className="text-[#EAB308] text-sm font-medium">
              Cancele quando quiser
            </span>
          </div>
          <div className="absolute flex flex-col md:flex-row -bottom-[5vh] md:-bottom-[80px] h-[75%] gap-6 text-left md:max-w-[80%]">
            <div className="bg-[#0A0F14] rounded-[40px] p-8 text-white flex flex-col w-full border border-slate-800/50 shadow-2xl">
              <h3 className="text-3xl text-[#EAB308] font-medium">
                Applin Pro
              </h3>
              <p className="my-4 text-slate-400">
                Otimização de currículos de alta performance com a estética corporativa que os recrutadores valorizam.
              </p>
              <div>
                <span className="font-bold text-4xl mr-1 text-white">R$ 68,90</span>
                <span className="text-slate-400">/ mês</span>
              </div>
              <div className="my-6">
                <div className="flex flex-col gap-2 text-xs md:text-base">
                  <div className="flex items-center gap-2">
                    <CheckIcon />
                    <span>Otimização ilimitada</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckIcon />
                    <span>Modelos High-End Corporate</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckIcon />
                    <span>Validação estrutural premium</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckIcon />
                    <span>Suporte prioritário</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckIcon />
                    <span>Sem contratos de fidelidade</span>
                  </div>
                </div>
              </div>
              <Link
                href="/gerar"
                passHref
                className="mt-auto"
              >
                <button className="bg-[#EAB308] text-slate-900 font-bold rounded-full py-4 px-10 w-full hover:bg-[#FACC15] transition-all duration-300 shadow-[0_0_20px_rgba(234,179,8,0.2)]">
                  Quero testar grátis
                </button>
              </Link>
            </div>
            <div className="rounded-[40px] shadow-2xl bg-white p-8 text-slate-900 flex flex-col w-full border border-slate-100">
              <h3 className="text-3xl text-[#0A0F14] font-medium">
                Applin Custom
              </h3>
              <p className="mt-4 text-slate-600">Para instituições e consultorias:</p>
              <div className="my-6">
                <div className="flex flex-col gap-2 text-sm md:text-base">
                  <div className="flex items-center gap-2">
                    <CheckIconBlack />
                    <span>Integração personalizada</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckIconBlack />
                    <span>White-label disponível</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckIconBlack />
                    <span>Processamento em larga escala</span>
                  </div>
                </div>
              </div>
              <p className="text-sm md:text-base text-slate-600">
                Soluções sob medida para o seu negócio. Fale com um de nossos consultores para um plano personalizado.
              </p>
              <Link
                href="https://wa.me/seu-numero"
                passHref
                target="_blank"
                className="mt-5 md:mt-auto"
              >
                <button className="w-full flex gap-2 items-center justify-center bg-[#0A0F14] text-white font-bold rounded-full py-3 md:py-4 md:px-10 hover:bg-slate-800 transition-colors">
                  <div className="relative w-6 h-6">
                    <Image
                      src="/landing-page/whatsapp.svg"
                      fill
                      alt="Whatsapp Logo"
                      className="object-cover object-left"
                    />
                  </div>
                  <span className="text-sm md:text-base ">
                    Falar com Consultor
                  </span>
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CheckIcon() {
  return (
    <div className="relative w-[20px] h-[20px]">
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-[#EAB308]">
        <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
  );
}

function CheckIconBlack() {
  return (
    <div className="relative w-[20px] h-[20px]">
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-slate-900">
        <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
  );
}
