"use client";

import Footer from "@/components/layout/Footer";
import RootHeader from "@/components/layout/RootHeader";
import BeforeAfterComparison from "@/components/landing/BeforeAfterComparison";
// import AudienceSection from "@/components/landing/AudienceSection";
// import DorSection from "@/components/landing/DorSection";
import FaqSection from "@/components/landing/FaqSection";
import HeroSection from "@/components/landing/HeroSection";
// import ImprovementsSection from "@/components/landing/ImprovementsSection";
import ComoFuncionaSection from "@/components/landing/ComoFuncionaSection";
import ServicesSection from "@/components/landing/ServicesSection";
import TestimonialsSection, { FounderStorySection } from "@/components/landing/Testimonials";
import CtaBreakSection from "@/components/landing/CtaBreakSection";
import TrustSection from "@/components/landing/TrustSection";
import BlogPreviewSection from "@/components/landing/BlogPreviewSection";
import { SUPPORT_WHATSAPP_URL } from "@/lib/constants";
import type { FaqItem } from "@/components/landing/FaqSection";

const INSTITUTIONAL_FAQ: FaqItem[] = [
  {
    question: "Que tipo de serviço o Applin oferece?",
    answer:
      "O Applin está construindo uma linha de serviços digitais para apoiar pessoas e negócios em diferentes necessidades. Cada serviço terá uma proposta, escopo e forma de contratação apresentados com clareza.",
  },
  {
    question: "Preciso entender de tecnologia ou inteligência artificial?",
    answer:
      "Não. Você explica o que precisa em linguagem simples e nossa equipe orienta os próximos passos. A tecnologia fica nos bastidores para tornar o processo mais prático.",
  },
  {
    question: "O atendimento é personalizado?",
    answer:
      "Sim. Antes de iniciar, entendemos seu contexto e verificamos qual solução faz sentido. Quando um serviço não for adequado, essa orientação também será informada.",
  },
  {
    question: "Como sei quanto vou pagar?",
    answer:
      "O investimento depende do serviço e do escopo necessário. Você recebe as condições e o que está incluído antes de confirmar a contratação, sem cobrança surpresa.",
  },
  {
    question: "Meus dados e informações ficam protegidos?",
    answer:
      "Tratamos as informações fornecidas com cuidado e usamos os dados apenas para executar e melhorar o serviço contratado, seguindo nossa política de privacidade.",
  },
  {
    question: "Posso falar com uma pessoa antes de contratar?",
    answer:
      "Sim. Se ainda tiver dúvidas, você pode falar com nosso suporte antes de tomar uma decisão. O objetivo é que você contrate apenas quando entender a proposta.",
  },
  {
    question: "E se a inteligência artificial gerar algo incorreto?",
    answer:
      "A tecnologia apoia o trabalho, mas não substitui a revisão e a decisão humana. As informações são conferidas dentro do processo e qualquer ajuste necessário pode ser tratado antes da entrega.",
  },
  {
    question: "Meu material já está pronto. Por que adaptar ou melhorar?",
    answer:
      "Mesmo quando algo já está pronto, uma revisão pode tornar a mensagem mais clara, organizada e adequada ao objetivo. A recomendação depende do seu contexto e não parte da ideia de refazer tudo.",
  },
  {
    question: "Posso revisar o resultado antes da entrega final?",
    answer:
      "Sim. O processo prevê uma etapa de revisão para que você entenda o que foi produzido, peça ajustes quando necessário e aprove o resultado final.",
  },
  {
    question: "Preciso fornecer todas as informações sozinho?",
    answer:
      "Não. Orientamos você sobre o que é necessário e organizamos as informações recebidas. Se algo importante estiver faltando, explicaremos antes de avançar.",
  },
  {
    question: "O serviço garante um resultado específico?",
    answer:
      "Nenhum serviço sério deve prometer resultados que dependem de fatores externos. O compromisso do Applin é entregar um processo claro, cuidadoso e alinhado ao objetivo combinado.",
  },
  {
    question: "Posso contratar outros serviços depois?",
    answer:
      "Sim. Você pode começar pela solução mais adequada para o momento e avaliar outros serviços conforme novas necessidades surgirem.",
  },
];

/** Fase 1: composição institucional com componentes já validados na LP antiga. */
export default function InstitutionalLandingClient() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <RootHeader />

      <main>
        <HeroSection
          variant="A"
          landingVersion="institutional_phase_1"
          title={
            <>
              <span className="block">Crie um currículo profissional</span>
              <span className="block">para a partir de R$ 19</span>
            </>
          }
          subtitle="Cole a vaga, envie seu currículo e veja uma versão mais clara, organizada e direcionada — sem precisar montar tudo no Canva ou no Word."
          ctaLabel="Criar meu currículo grátis"
          secondaryLink={{ label: "Como funciona", href: "#como-funciona" }}
          showBadge={false}
          backgroundImage="/images/landing/candidates/hero-grupo-profissoes-01.webp"
          centered
        />

        <ServicesSection />
        <ComoFuncionaSection />
        {/* <AudienceSection /> */}
        {/* <DorSection /> */}
        {/* <ImprovementsSection /> */}
        <BeforeAfterComparison />
        <TestimonialsSection audienceMode="worker-first" />
        <CtaBreakSection landingVersion="institutional_phase_1" />
        <FounderStorySection />
        <TrustSection />
        <BlogPreviewSection />
        <FaqSection questions={INSTITUTIONAL_FAQ} />
        {/* <section className="bg-background px-4 pb-16" aria-label="Suporte pré-venda">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 rounded-2xl border border-border bg-card px-6 py-5 text-center shadow-sm sm:flex-row sm:text-left">
            <div>
              <h2 className="font-bold text-foreground">Ainda ficou com alguma dúvida?</h2>
              <p className="mt-1 text-sm text-muted-foreground">Fale com uma pessoa antes de começar.</p>
            </div>
            <a
              href={SUPPORT_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center rounded-md bg-[#25D366] px-4 py-2 text-sm font-bold text-white transition hover:brightness-95"
            >
              Falar no WhatsApp
            </a>
          </div>
        </section> */}
      </main>

      <Footer />
    </div>
  );
}
