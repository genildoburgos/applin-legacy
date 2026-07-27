"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { MinusCircle, PlusCircle } from "lucide-react";
import { useState } from "react";
import { MICRO_SAAS_PRICE_LABEL, formatDynamicCurrency } from "@/lib/billing";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";

interface FAQItem {
  question: string;
  answer: string;
}

const pricingFaqContent: Record<RouteUiLanguage, { title: string; questions: FAQItem[] }> = {
  pt: {
    title: "Perguntas frequentes sobre os preços",
    questions: [
      {
        question: "Como funciona a validade dos arquivos?",
        answer:
          "Os links para download do PDF e DOCX enviados para seu e-mail ficam ativos por 7 dias. Recomendamos baixar e salvar os arquivos em seu computador ou celular assim que recebê-los.",
      },
      {
        question: "Preciso criar uma conta ou login?",
        answer:
          "Não. O Applin opera em modelo transacional puro. Você pode fazer a otimização e ver o preview sem precisar criar conta ou memorizar senhas. Suas gerações ficam seguras e associadas apenas ao e-mail informado por você.",
      },
      {
        question: "Como funciona a cobrança?",
        answer:
          `Não há assinaturas mensais ou cobranças escondidas. Você faz a otimização de forma totalmente gratuita e visualiza o resultado. Cobramos uma taxa única de ${MICRO_SAAS_PRICE_LABEL} apenas se decidir baixar os arquivos completos.`,
      },
      {
        question: "Posso editar o currículo antes de baixar?",
        answer:
          "Sim. Você vê o preview em tempo real no nosso editor interativo, onde pode fazer ajustes manuais e corrigir informações antes de efetuar o pagamento do download.",
      },
      {
        question: "Quais formas de pagamento são aceitas?",
        answer:
          "Aceitamos Pix e Cartão de Crédito processados com segurança via Mercado Pago. O pagamento por Pix é confirmado na hora e libera os arquivos instantaneamente.",
      },
      {
        question: "Posso pedir reembolso?",
        answer:
          "Sim. Oferecemos garantia incondicional de 7 dias. Se houver algum problema de recebimento ou se você não estiver satisfeito com o resultado da otimização, fale conosco e faremos o estorno integral do valor pago.",
      },
      {
        question: "Quantos currículos posso otimizar?",
        answer:
          `Você pode gerar a otimização e ver o preview de quantos currículos quiser. A taxa única de ${MICRO_SAAS_PRICE_LABEL} aplica-se para cada currículo individual que decidir baixar.`,
      },
    ],
  },
  en: {
    title: "Pricing FAQ",
    questions: [
      {
        question: "How long do download links stay valid?",
        answer:
          "The PDF and DOCX download links sent to your email stay active for 7 days. Download and save the files as soon as you receive them.",
      },
      {
        question: "Do I need to create an account?",
        answer:
          "No. Applin uses a transactional flow. You can optimize your resume and preview the result without creating an account or password.",
      },
      {
        question: "How does billing work?",
        answer:
          `There are no monthly subscriptions or hidden charges. You optimize and preview for free. A one-time ${formatDynamicCurrency("US", "en")} fee is charged only if you decide to download the complete files.`,
      },
      {
        question: "Can I edit the resume before downloading?",
        answer:
          "Yes. You can review the live preview in the editor and make manual adjustments before paying for the download.",
      },
      {
        question: "Which payment methods are accepted?",
        answer:
          "International checkout is processed securely by Stripe with supported credit and debit cards.",
      },
      {
        question: "Can I request a refund?",
        answer:
          "Yes. Applin offers an unconditional 7-day guarantee. If you are not satisfied with the result, contact support and we will process a full refund.",
      },
      {
        question: "How many resumes can I optimize?",
        answer:
          `You can generate and preview as many optimizations as you need. The ${formatDynamicCurrency("US", "en")} fee applies to each individual resume you choose to download.`,
      },
    ],
  },
  es: {
    title: "Preguntas frecuentes sobre precios",
    questions: [
      {
        question: "¿Cuánto duran los enlaces de descarga?",
        answer:
          "Los enlaces para descargar el PDF y DOCX enviados a tu correo permanecen activos durante 7 días. Descarga y guarda los archivos apenas los recibas.",
      },
      {
        question: "¿Necesito crear una cuenta?",
        answer:
          "No. Applin funciona con un flujo transaccional. Puedes optimizar tu currículum y ver la vista previa sin crear una cuenta ni contraseña.",
      },
      {
        question: "¿Cómo funciona el cobro?",
        answer:
          `No hay suscripciones mensuales ni cargos ocultos. Optimizas y ves la vista previa gratis. Se cobra un pago único de ${formatDynamicCurrency("US", "es")} solo si decides descargar los archivos completos.`,
      },
      {
        question: "¿Puedo editar el currículum antes de descargar?",
        answer:
          "Sí. Puedes revisar la vista previa en vivo en el editor y hacer ajustes manuales antes de pagar la descarga.",
      },
      {
        question: "¿Qué métodos de pago se aceptan?",
        answer:
          "El checkout internacional se procesa de forma segura con Stripe mediante tarjetas de crédito y débito compatibles.",
      },
      {
        question: "¿Puedo pedir reembolso?",
        answer:
          "Sí. Applin ofrece garantía incondicional de 7 días. Si no estás satisfecho con el resultado, contacta al soporte y procesaremos el reembolso completo.",
      },
      {
        question: "¿Cuántos currículums puedo optimizar?",
        answer:
          `Puedes generar y previsualizar tantas optimizaciones como necesites. El pago de ${formatDynamicCurrency("US", "es")} aplica a cada currículum individual que decidas descargar.`,
      },
    ],
  },
};

interface QuestionProps {
  question: string;
  answer: string;
  selectedQuestion: string;
}

function Question({ question, answer, selectedQuestion }: QuestionProps) {
  const isOpen = selectedQuestion === question;

  return (
    <Accordion.Item
      value={question}
      className="border-b border-border py-5 outline-none last:border-b-0"
    >
      <Accordion.Header className="flex">
        <Accordion.Trigger className="group flex w-full items-center justify-between outline-none">
          <span
            className={`text-left font-semibold transition-colors ${
              isOpen
                ? "text-primary"
                : "text-foreground group-hover:text-primary"
            }`}
          >
            {question}
          </span>
          <div
            className={`ml-4 shrink-0 transition-colors ${
              isOpen
                ? "text-primary"
                : "text-muted-foreground group-hover:text-foreground"
            }`}
          >
            {isOpen ? (
              <MinusCircle className="h-5 w-5" aria-hidden="true" />
            ) : (
              <PlusCircle className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content className="mt-3 text-sm font-medium leading-relaxed text-muted-foreground outline-none">
        {answer}
      </Accordion.Content>
    </Accordion.Item>
  );
}

export default function PricingFaqSection({ locale = "pt" }: { locale?: RouteUiLanguage }) {
  const content = pricingFaqContent[locale];
  const [selectedQuestion, setSelectedQuestion] = useState(
    content.questions[0]?.question ?? "",
  );

  return (
    <section className="mt-16 pb-4">
      <h2 className="mb-8 text-center text-2xl font-semibold text-foreground md:text-3xl">
        {content.title}
      </h2>
      <div className="w-full">
        <Accordion.Root
          type="single"
          collapsible
          value={selectedQuestion}
          onValueChange={(val) => setSelectedQuestion(val)}
          className="overflow-hidden rounded-lg border border-border bg-card px-6 py-2"
        >
          {content.questions.map((item) => (
            <Question
              key={item.question}
              question={item.question}
              answer={item.answer}
              selectedQuestion={selectedQuestion}
            />
          ))}
        </Accordion.Root>
      </div>
    </section>
  );
}
