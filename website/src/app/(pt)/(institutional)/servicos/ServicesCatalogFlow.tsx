"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { BriefcaseBusiness, FileText, Mail, MessageCircle, MessagesSquare, ScrollText, Sparkles } from "lucide-react";
import { SERVICES, getServicePrice, getServicePriceInCents, type ServiceCard } from "@/components/landing/services-catalog";
import { formatCurrency } from "@/lib/billing";
import { getWhatsAppUrl } from "@/lib/constants";
import { trackEvent } from "@/lib/analytics";
import { createPublicCheckout, createPublicResume } from "@/lib/public-api";

const SERVICE_ICONS = [Sparkles, FileText, BriefcaseBusiness, Mail, ScrollText, MessagesSquare];

function getContactUrl(serviceTitle: string, details?: string) {
  const message = details
    ? `Olá! Quero comprar o serviço "${serviceTitle}". ${details}`
    : `Olá! Gostaria de saber mais sobre o serviço: ${serviceTitle}.`;
  return getWhatsAppUrl("services", message);
}

export default function ServicesCatalogFlow() {
  const [selectedService, setSelectedService] = useState<ServiceCard | null>(null);
  const [step, setStep] = useState<1 | 2>(1);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [addonServiceIds, setAddonServiceIds] = useState<string[]>([]);
  const [purchaseState, setPurchaseState] = useState<"idle" | "uploading" | "creating_checkout" | "redirecting" | "error">("idle");
  const [purchaseError, setPurchaseError] = useState<string | null>(null);
  const formRef = useRef<HTMLElement>(null);
  const stepTwoRef = useRef<HTMLElement>(null);

  const addonServices = selectedService
    ? SERVICES.filter((service) => service.id !== selectedService.id)
    : [];
  const totalInCents = selectedService
    ? getServicePriceInCents(selectedService) + addonServices
      .filter((service) => addonServiceIds.includes(service.id))
      .reduce((total, service) => total + getServicePriceInCents(service), 0)
    : 0;

  useEffect(() => {
    if (selectedService) formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [selectedService]);

  function selectService(service: ServiceCard) {
    setSelectedService(service);
    setStep(1);
    setResumeFile(null);
    setJobDescription("");
    setName("");
    setEmail("");
    setPhone("");
    setAddonServiceIds([]);
  }

  function toggleAddon(serviceId: string) {
    setAddonServiceIds((current) => current.includes(serviceId)
      ? current.filter((id) => id !== serviceId)
      : [...current, serviceId]);
  }

  function handleNext(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStep(2);
    requestAnimationFrame(() => stepTwoRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  async function handlePurchase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedService || !resumeFile || purchaseState !== "idle") return;

    setPurchaseError(null);
    try {
      setPurchaseState("uploading");
      const resume = await createPublicResume({ email, file: resumeFile, jobDescription });
      const serviceIds = [selectedService.id, ...addonServiceIds];

      setPurchaseState("creating_checkout");
      const checkout = await createPublicCheckout({
        email,
        resumeId: resume.resumeId,
        serviceIds,
        returnUrl: "/servicos/retorno",
      });

      window.sessionStorage.setItem("applin_last_order_id", checkout.orderId);
      setPurchaseState("redirecting");
      window.location.assign(checkout.initPoint);
    } catch (error) {
      setPurchaseState("idle");
      setPurchaseError(error instanceof Error ? error.message : "Não foi possível iniciar o pagamento.");
    }
  }

  const purchaseButtonLabel = purchaseState === "uploading"
    ? "Enviando currículo..."
    : purchaseState === "creating_checkout"
      ? "Preparando pagamento..."
      : purchaseState === "redirecting"
        ? "Redirecionando..."
        : "Comprar serviço";

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-6 sm:mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-800 sm:text-4xl">Serviços</h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-slate-600">Escolha o serviço que mais combina com o que você precisa para melhorar sua candidatura.</p>
        <a href={getWhatsAppUrl("services", "Ola! Estou na pagina de servicos e gostaria de receber ajuda para escolher a melhor opcao.")} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("whatsapp_cta_clicked", { source: "services" })} className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#168c4a] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#11743d] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#168c4a] focus-visible:ring-offset-2"><MessageCircle className="size-4" aria-hidden="true" />Falar com um especialista no WhatsApp</a>
      </header>

      <section aria-labelledby="services-list-title">
        <h2 id="services-list-title" className="sr-only">Serviços disponíveis</h2>
        <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
          {SERVICES.map((service, index) => {
            const Icon = SERVICE_ICONS[index];
            const isSelected = selectedService?.id === service.id;

            return (
              <article key={service.id} className={`flex flex-col gap-4 border-b border-slate-200 px-5 py-5 last:border-b-0 sm:flex-row sm:items-center sm:px-7 ${isSelected ? "bg-blue-50" : ""}`}>
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700"><Icon className="size-5" aria-hidden="true" /></div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-slate-900">{String(index + 1).padStart(2, "0")}. {service.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{service.howItWorks}</p>
                    <p className="mt-1 text-sm text-slate-700">A partir de <strong>{getServicePrice(service)}</strong></p>
                  </div>
                </div>
                <button type="button" onClick={() => selectService(service)} aria-pressed={isSelected} className={`inline-flex min-h-10 shrink-0 items-center justify-center rounded border px-5 py-2 text-xs font-semibold uppercase tracking-wide focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:w-44 ${isSelected ? "border-blue-700 bg-blue-700 text-white" : "border-blue-600 text-blue-700 hover:bg-blue-50"}`}>
                  {isSelected ? "Selecionado" : "Selecionar"}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <p className="mt-7 text-center text-base text-slate-700">
        Não encontrou a opção que gostaria?{" "}
        <a href={getContactUrl("outro serviço")} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("whatsapp_cta_clicked", { source: "services" })} className="font-medium text-[#168c4a] underline underline-offset-2 hover:text-[#11743d]">Fale com a gente aqui.</a>
      </p>

      {selectedService && (
        <>
        <section ref={formRef} aria-labelledby="service-form-title" className="mt-14 scroll-mt-24">
          <div className="mb-5">
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Etapa 1 de 2</p>
            <h2 id="service-form-title" className="mt-1 text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">Conte sobre o seu currículo</h2>
            <p className="mt-2 text-base text-slate-600">Serviço escolhido: <strong>{selectedService.title}</strong></p>
          </div>

          <form onSubmit={handleNext} className="rounded-md border border-slate-200 bg-white p-5 sm:p-7">
            <label htmlFor="resume-file" className="block text-sm font-medium text-slate-700">Seu currículo</label>
            <input id="resume-file" type="file" accept=".pdf,.doc,.docx" required onChange={(event) => setResumeFile(event.target.files?.[0] ?? null)} className="mt-2 block w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-600 file:mr-3 file:rounded file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-700" />
            <p className="mt-1 text-xs text-slate-500">Envie PDF, DOC ou DOCX. Pode ser o currículo que você já tem.</p>
            <label htmlFor="job-description" className="mt-6 block text-sm font-medium text-slate-700">Descrição da vaga <span className="font-normal text-slate-500">(opcional)</span></label>
            <textarea id="job-description" value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} rows={6} placeholder="Cole aqui a descrição da vaga, se tiver uma específica." className="mt-2 block w-full resize-y rounded border border-slate-300 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600" />
            <button type="submit" className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">Próximo</button>
          </form>
        </section>
        {step === 2 && (
          <section ref={stepTwoRef} aria-labelledby="customer-form-title" className="mt-14 scroll-mt-24">
            <div className="mb-5">
              <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Etapa 2 de 2</p>
              <h2 id="customer-form-title" className="mt-1 text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">Seus dados para finalizar</h2>
              <p className="mt-2 text-base text-slate-600">Serviço escolhido: <strong>{selectedService.title}</strong></p>
            </div>
            <form onSubmit={handlePurchase} className="rounded-md border border-slate-200 bg-white p-5 sm:p-7">
              <div className="grid gap-5 sm:grid-cols-2">
                <div><label htmlFor="customer-name" className="block text-sm font-medium text-slate-700">Nome completo</label><input id="customer-name" value={name} onChange={(event) => setName(event.target.value)} required placeholder="Seu nome" className="mt-2 block w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600" /></div>
                <div><label htmlFor="customer-email" className="block text-sm font-medium text-slate-700">E-mail</label><input id="customer-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="seu@email.com" className="mt-2 block w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600" /></div>
                <div><label htmlFor="customer-phone" className="block text-sm font-medium text-slate-700">Telefone <span className="font-normal text-slate-500">(opcional)</span></label><input id="customer-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="(00) 00000-0000" className="mt-2 block w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600" /></div>
              </div>
              <div className="mt-6 rounded border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                <div className="flex items-center justify-between gap-4"><span>{selectedService.title}</span><strong className="text-slate-900">{getServicePrice(selectedService)}</strong></div>
                {addonServiceIds.length > 0 && <p className="mt-2 text-xs text-slate-600">+ {addonServiceIds.length} complemento(s)</p>}
                <div className="mt-3 flex items-center justify-between gap-4 border-t border-slate-200 pt-3 text-base"><strong>Total da entrega</strong><strong className="text-slate-900">{formatCurrency(totalInCents / 100)}</strong></div>
                <p className="mt-2 text-xs text-slate-500">Pagamento único • Sem assinatura • Pagamento seguro via Mercado Pago</p>
              </div>
              {purchaseError && <p role="alert" className="mt-5 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{purchaseError}</p>}
              <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse"><button type="submit" disabled={purchaseState !== "idle"} className="inline-flex min-h-11 flex-1 items-center justify-center rounded bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">{purchaseButtonLabel}</button><button type="button" onClick={() => setStep(1)} disabled={purchaseState !== "idle"} className="inline-flex min-h-11 flex-1 items-center justify-center rounded border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">Voltar</button></div>
              <details className="mt-6 border-t border-slate-200 pt-4">
                <summary className="cursor-pointer text-sm font-medium text-slate-700 hover:text-blue-700">Quer adicionar algo ao seu pedido?</summary>
                <div className="pt-3">
                  <p className="text-sm text-slate-600">Escolha outros serviços, se precisar deles.</p>
                  <div className="mt-3 divide-y divide-slate-200 rounded border border-slate-200">
                    {addonServices.map((service) => {
                      const isAddonSelected = addonServiceIds.includes(service.id);

                      return (
                        <label key={service.id} className={`flex cursor-pointer items-start gap-3 px-4 py-3 ${isAddonSelected ? "bg-blue-50" : ""}`}>
                          <input type="checkbox" checked={isAddonSelected} onChange={() => toggleAddon(service.id)} className="mt-1 size-4 accent-blue-600" />
                          <span className="min-w-0 flex-1 text-sm text-slate-700">
                            <span className="block font-medium text-slate-900">{service.title}</span>
                            <span className="mt-1 block text-xs text-slate-500">{service.howItWorks}</span>
                          </span>
                          <strong className="shrink-0 text-sm text-slate-900">{getServicePrice(service)}</strong>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </details>
            </form>
          </section>
        )}
        </>
      )}
    </main>
  );
}
