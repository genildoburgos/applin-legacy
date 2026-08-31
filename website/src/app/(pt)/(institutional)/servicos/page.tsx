import type { Metadata } from "next";
import { BriefcaseBusiness, Check, FileText, Mail, MessagesSquare, ScrollText, Sparkles } from "lucide-react";
import RootHeader from "@/components/layout/RootHeader";
import { KIT_OPTIONS, SERVICES, getKitPrice, getKitSavings, getServicePrice } from "@/components/landing/services-catalog";
import { SUPPORT_WHATSAPP_URL } from "@/lib/constants";

const title = "Serviços para seu currículo | Applin";
const description = "Conheça os serviços do Applin para organizar seu currículo e preparar sua candidatura.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://applin.com.br/servicos" },
};

const SERVICE_ICONS = [Sparkles, FileText, BriefcaseBusiness, Mail, ScrollText, MessagesSquare];

function getContactUrl(serviceTitle: string) {
  return `${SUPPORT_WHATSAPP_URL}?text=${encodeURIComponent(`Olá! Gostaria de saber mais sobre o serviço: ${serviceTitle}.`)}`;
}

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <RootHeader />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <header className="mb-6 sm:mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-800 sm:text-4xl">Serviços</h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-slate-600">
            Escolha o serviço que mais combina com o que você precisa para melhorar sua candidatura.
          </p>
        </header>

        <section aria-labelledby="kits-title" className="mb-12">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
            <h2 id="kits-title" className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">Kits</h2>
            <p className="mt-2 text-base leading-7 text-slate-600">
              Escolha um pacote completo e receba os materiais que precisa em um só pedido.
            </p>
            </div>
            <a
              href={getContactUrl("dúvida sobre os kits")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded bg-[#25D366] px-4 py-2 text-sm font-semibold text-white hover:bg-[#20bd5a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 sm:self-auto"
            >
              Falar com uma pessoa no WhatsApp
            </a>
          </div>

          <div className="grid items-stretch gap-4 lg:grid-cols-3">
            {KIT_OPTIONS.map((kit) => {
              const isRecommended = kit.id === "APPLICATION_KIT";

              return (
              <article key={kit.id} className={`relative flex h-full min-h-[500px] flex-col rounded-md bg-white p-5 ${isRecommended ? "border-2 border-blue-600 pt-8" : "border border-slate-200"}`}>
                {isRecommended && (
                  <span className="absolute left-5 top-0 -translate-y-1/2 rounded bg-blue-600 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                    Mais escolhido
                  </span>
                )}
                <h3 className="text-lg font-bold text-slate-900">{kit.title}</h3>
                <p className="mt-2 min-h-12 text-sm leading-6 text-slate-600">{kit.description}</p>
                <p className="mt-4 text-sm text-slate-700">
                  A partir de <strong className="text-base text-slate-900">{getKitPrice(kit)}</strong>
                </p>
                {getKitSavings(kit) !== "R$ 0,00" && (
                  <p className="mt-1 text-sm font-semibold text-green-700">Economize {getKitSavings(kit)}</p>
                )}
                <p className="mt-3 text-xs text-slate-500">Sem assinatura • Pagamento único • Entrega imediata</p>
                <div className="my-4 border-t border-slate-200" />
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Você recebe</p>
                <ul className="mt-3 space-y-2 text-sm leading-5 text-slate-700">
                  {kit.includes.map((item) => (
                    <li key={item} className="flex gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-blue-700" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href={getContactUrl(kit.title)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex min-h-10 items-center justify-center rounded border border-blue-600 px-5 py-2 text-xs font-semibold uppercase tracking-wide text-blue-700 hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  Selecionar kit
                </a>
              </article>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="services-list-title">
          <h2 id="services-list-title" className="sr-only">Serviços disponíveis</h2>
          <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
            {SERVICES.map((service, index) => {
              const Icon = SERVICE_ICONS[index];

              return (
                <article
                  key={service.id}
                  className="flex flex-col gap-4 border-b border-slate-200 px-5 py-5 last:border-b-0 sm:flex-row sm:items-center sm:px-7"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                      <Icon className="size-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-slate-900">{service.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-slate-600">{service.howItWorks}</p>
                      <p className="mt-1 text-sm text-slate-700">
                        A partir de <strong>{getServicePrice(service)}</strong>
                      </p>
                    </div>
                  </div>

                  <a
                    href={getContactUrl(service.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 shrink-0 items-center justify-center rounded border border-blue-600 px-5 py-2 text-xs font-semibold uppercase tracking-wide text-blue-700 hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:w-44"
                  >
                    Selecionar
                  </a>
                </article>
              );
            })}
          </div>
        </section>

        <p className="mt-7 text-center text-base text-slate-700">
          Não encontrou a opção que gostaria?{" "}
          <a
            href={getContactUrl("outro serviço")}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900"
          >
            Fale com a gente aqui.
          </a>
        </p>
      </main>
    </div>
  );
}
