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
import TestimonialsSection from "@/components/landing/Testimonials";
import CtaBreakSection from "@/components/landing/CtaBreakSection";
import TrustSection from "@/components/landing/TrustSection";
import BlogPreviewSection from "@/components/landing/BlogPreviewSection";
import FinalCtaSection from "@/components/landing/FinalCtaSection";
import type { FaqItem } from "@/components/landing/FaqSection";
import FloatingAction from "@/components/common/FloatingAction";
import { getWhatsAppUrl } from "@/lib/constants";

const INSTITUTIONAL_FAQ: FaqItem[] = [
  {
    question: "Como o Applin ajuda a conseguir mais entrevistas?",
    answer:
      "A maioria das vagas recebe dezenas de currículos e os recrutadores fazem uma triagem rápida. O Applin organiza suas experiências com clareza, destacando suas principais competências e adequando o currículo aos requisitos que as empresas procuram.",
  },
  {
    question: "Preciso entender de tecnologia ou saber formatar no Word?",
    answer:
      "Não. Você não precisa mexer em modelos difíceis ou quebrar a cabeça com formatação. Você apenas envia seus dados ou currículo atual e nós entregamos o material pronto e formatado em PDF e Word.",
  },
  {
    question: "Funciona se eu tiver pouca experiência ou trabalho autônomo?",
    answer:
      "Sim. Se você trabalhou por conta própria, prestou serviços, fez bicos ou está buscando o primeiro emprego, nós estruturamos seu histórico de forma profissional e verdadeira, valorizando tudo o que você já realizou.",
  },
  {
    question: "Como e quando recebo meu currículo pronto?",
    answer:
      "A entrega é rápida e digital. Assim que o pagamento for confirmado, os arquivos em PDF e Word (DOCX) chegam direto no seu e-mail e você recebe uma notificação no WhatsApp para baixar e usar na hora.",
  },
  {
    question: "É uma assinatura mensal com cobrança recorrente?",
    answer:
      "Não. O Applin funciona com pagamento único por serviço contratado. Você não paga mensalidade, não fica preso a assinaturas e não tem cobranças automáticas no cartão.",
  },
  {
    question: "Meus dados e informações pessoais ficam seguros?",
    answer:
      "Sim. Suas informações são tratadas com total sigilo e utilizadas exclusivamente para gerar seus materiais profissionais. Não compartilhamos nem vendemos seus dados para terceiros.",
  },
  {
    question: "E se eu precisar de ajustes no resultado?",
    answer:
      "Você recebe o currículo também em formato Word (DOCX), o que permite fazer edições sempre que quiser, além de contar com o suporte da nossa equipe para tirar dúvidas.",
  },
  {
    question: "Posso falar com uma pessoa se tiver dúvidas antes de contratar?",
    answer:
      "Sim. Nossa equipe de suporte está disponível pelo WhatsApp para ajudar você a escolher o serviço ideal para o seu momento profissional.",
  },
  {
    question: "Posso solicitar um serviço diretamente pelo WhatsApp?",
    answer: (
      <>Sim. Você pode conversar com a Applin, tirar dúvidas, enviar suas informações e receber orientação sobre o serviço mais indicado. <a href={getWhatsAppUrl("services", "Ola! Gostaria de solicitar orientacao sobre um servico.")} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#168c4a] underline underline-offset-2">Falar pelo WhatsApp.</a></>
    ),
  },
];

/** Fase 1: composição institucional com foco em clareza, autoridade e conversão. */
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
              <span className="block">Seu currículo profissional</span>
              <span className="block">pronto para a vaga que você quer</span>
            </>
          }
          subtitle="Envie seu currículo ou informações de trabalho e receba uma versão clara, elegante e direcionada para a vaga — sem perder tempo brigando com Word ou Canva."
          ctaLabel="Escolher serviço e criar currículo"
          subCta="Entrega rápida por e-mail e WhatsApp • Pagamento único a partir de R$ 15 • Sem assinatura"
          secondaryLink={{ label: "Faça uma simulação", href: "/servicos" }}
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
        <CtaBreakSection
          landingVersion="institutional_phase_1"
          headline="As melhores vagas fecham rápido. Destaque-se na triagem."
          subline="Tenha um currículo profissional organizado para a vaga que você quer. Pagamento único, sem assinatura."
          ctaLabel="Quero meu currículo profissional"
        />
        <TrustSection />
        <BlogPreviewSection />
        <FaqSection questions={INSTITUTIONAL_FAQ} />
        <FinalCtaSection />
      </main>

      <Footer />
      <FloatingAction />
    </div>
  );
}
