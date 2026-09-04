"use client";

import { ArrowRight, MessageCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { getWhatsAppUrl } from "@/lib/constants";

export default function FinalCtaSection() {
  const whatsappHref = getWhatsAppUrl(
    "final_cta",
    "Ola! Cheguei ao final da pagina e gostaria de tirar uma duvida sobre os servicos da Applin."
  );

  return (
    <section className="bg-background px-4 pb-20 pt-4 sm:px-8 md:pb-28 md:pt-8">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-[#071427] px-6 py-12 text-center shadow-xl sm:px-12 md:px-20 md:py-16">
        <div className="mx-auto max-w-3xl">
          <span className="mb-4 inline-flex rounded-full bg-[#fbbd08]/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#fbbd08]">
            Próximo passo
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-white md:text-5xl">
            Pronto para se apresentar melhor às empresas?
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/70 md:text-lg">
            Escolha o serviço ideal para o seu momento e receba materiais profissionais, claros e prontos para usar.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="#servicos"
              onClick={() => trackEvent("landing_cta_clicked", { click_location: "final_cta", landingVersion: "institutional_phase_1" })}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#fbbd08] px-6 py-3 text-sm font-bold text-[#071427] transition hover:bg-[#ffd34d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbd08] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071427] sm:w-auto"
            >
              Escolher meu serviço
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("whatsapp_cta_clicked", { source: "final_cta" })}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-white/20 px-6 py-3 text-sm font-bold text-white transition hover:border-[#25D366] hover:bg-[#25D366]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071427] sm:w-auto"
            >
              <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
              Falar pelo WhatsApp
            </a>
          </div>

          <p className="mt-6 text-xs text-white/45">
            Pagamento único • Sem assinatura • Suporte humano
          </p>
        </div>
      </div>
    </section>
  );
}
