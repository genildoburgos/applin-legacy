"use client";

import Footer from "@/components/layout/Footer";
import RootHeader from "@/components/layout/RootHeader";
import BeforeAfterComparison from "@/components/landing/BeforeAfterComparison";
import AudienceSection from "@/components/landing/AudienceSection";
import DorSection from "@/components/landing/DorSection";
import FaqSection from "@/components/landing/FaqSection";
import HeroSection from "@/components/landing/HeroSection";
import ImprovementsSection from "@/components/landing/ImprovementsSection";
import ComoFuncionaSection from "@/components/landing/ComoFuncionaSection";
import ServicesSection from "@/components/landing/ServicesSection";
import TestimonialsSection from "@/components/landing/Testimonials";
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
              Soluções digitais para transformar
              <span className="block text-brand">ideias em movimento.</span>
            </>
          }
          subtitle="O Applin reúne serviços práticos, tecnologia e inteligência artificial para ajudar pessoas e negócios a avançarem com mais clareza, velocidade e confiança."
          ctaLabel="Conhecer o Applin"
          subCta="Comece com uma solução e evolua no seu ritmo."
          secondaryLink={{ label: "Ver como funciona", href: "#como-funciona" }}
          backgroundImage="/images/successful_candidate.jpg"
          centered
        />

        <ComoFuncionaSection />
        <ServicesSection />
        <AudienceSection />
        <DorSection />
        <ImprovementsSection />
        <BeforeAfterComparison />
        <TestimonialsSection audienceMode="worker-first" />
        <FaqSection questions={INSTITUTIONAL_FAQ} />
      </main>

      <Footer />
    </div>
  );
}
