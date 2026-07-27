import type { Metadata } from "next";
import type { RouteUiLanguage } from "./route-locale";
import {
  getInstitutionalRouteAlternates,
  INSTITUTIONAL_ROUTE_MAP,
  type InstitutionalRouteId,
} from "./institutional-routes";
import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";

const ogImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Applin - AI Resume Builder & ATS Score",
};

interface InstitutionalContent {
  title: string;
  description: string;
  keywords?: string[];
}

const INSTITUTIONAL_METADATA_MAP: Record<
  InstitutionalRouteId,
  Record<RouteUiLanguage, InstitutionalContent>
> = {
  home: {
    pt: {
      title: "Applin | Currículo com IA e Score ATS Grátis",
      description:
        "Crie e adapte seu currículo para diferentes vagas com Inteligência Artificial. Veja o Score ATS e o preview grátis antes de baixar PDF e DOCX.",
      keywords: ["currículo com ia", "currículo otimizado", "score ats", "adaptar currículo", "applin"],
    },
    en: {
      title: "Applin | AI Resume Builder & Free ATS Checker",
      description:
        "Tailor your resume for specific job descriptions with AI. Check your ATS score and preview your optimized resume before downloading PDF and DOCX.",
      keywords: ["ai resume builder", "ats resume checker", "tailor resume", "ats score", "applin"],
    },
    es: {
      title: "Applin | Creador de Currículum con IA y Score ATS Gratis",
      description:
        "Crea y adapta tu currículum para diferentes vacantes con Inteligencia Artificial. Revisa tu Score ATS y vista previa gratis antes de descargar PDF y DOCX.",
      keywords: ["crear curriculum con ia", "evaluador ats", "adaptar curriculum", "score ats", "applin"],
    },
  },
  "curriculo-com-ia": {
    pt: {
      title: "Currículo com IA para Cada Vaga | Otimização ATS | Applin",
      description:
        "Entenda como a IA analisa a vaga, identifica palavras-chave e adapta seu currículo para sistemas ATS. Veja o Score e o resultado antes de pagar.",
      keywords: ["currículo com ia", "currículo otimizado", "score ats", "palavras-chave currículo"],
    },
    en: {
      title: "AI Resume Builder for Every Job | ATS Optimization | Applin",
      description:
        "See how AI analyzes job descriptions, extracts keywords and tailors your resume for ATS screeners. Check your ATS score and preview before paying.",
      keywords: ["ai resume builder", "ats optimization", "resume keywords", "tailored resume"],
    },
    es: {
      title: "Currículum con IA para Cada Vacante | Optimización ATS | Applin",
      description:
        "Descubre cómo la IA analiza la vacante, identifica palabras clave y adapta tu currículum para sistemas ATS. Mira tu Score antes de pagar.",
      keywords: ["curriculum con ia", "optimizacion ats", "palabras clave curriculum"],
    },
  },
  "curriculo-ats-gupy": {
    pt: {
      title: "Adapte seu Currículo para a Gupy com IA | Applin",
      description:
        "Aumente seu Match na Gupy reescrevendo suas experiências com as palavras-chave exatas da vaga. Teste o seu Score ATS gratuitamente.",
    },
    en: {
      title: "ATS Resume Optimization for Gupy & HR Screeners | Applin",
      description:
        "Increase your ATS match score by aligning your resume experiences with exact job requirements. Test your ATS score for free.",
    },
    es: {
      title: "Adapta tu Currículum para Sistemas ATS y Gupy con IA | Applin",
      description:
        "Aumenta tu coincidencia ATS reescribiendo tus experiencias con las palabras clave exactas de la oferta. Prueba tu Score ATS gratis.",
    },
  },
  "curriculo-programador-junior": {
    pt: {
      title: "Currículo para Programador Júnior com IA | Applin",
      description:
        "Destaque seus projetos, tecnologias e conhecimentos práticos. Veja como a IA estrutura seu currículo para vagas de desenvolvimento júnior.",
    },
    en: {
      title: "Junior Developer Resume Guide & AI Builder | Applin",
      description:
        "Highlight your tech stack, projects and skills clearly. Learn how AI structures junior developer resumes to pass ATS screeners.",
    },
    es: {
      title: "Currículum para Programador Junior con IA | Applin",
      description:
        "Destaca tus proyectos, tecnologias y conocimientos practicos. Mira como la IA estructura tu curriculum para ofertas dev junior.",
    },
  },
  "curriculo-para-estagio": {
    pt: {
      title: "Currículo para Estágio: Como Fazer com IA | Applin",
      description:
        "Organize suas atividades acadêmicas, projetos e cursos. Descubra como a IA adapta seu currículo de estágio para processos seletivos.",
    },
    en: {
      title: "Internship Resume Guide & AI Generator | Applin",
      description:
        "Organize academic coursework, student projects and leadership roles. Let AI format your internship resume for top recruiters.",
    },
    es: {
      title: "Currículum para Pasantía o Prácticas con IA | Applin",
      description:
        "Organiza tus proyectos académicos, cursos y habilidades. Descubre cómo la IA adapta tu currículum para procesos de pasantía.",
    },
  },
  "curriculo-primeiro-emprego": {
    pt: {
      title: "Currículo Primeiro Emprego: Modelo e Guia com IA | Applin",
      description:
        "Monte um currículo forte mesmo sem experiência formal. Veja como estruturar habilidades e formação para atrair recrutadores.",
    },
    en: {
      title: "First Job Resume Guide & AI Template | Applin",
      description:
        "Build a compelling entry-level resume without formal work experience. Learn how to present skills and education to recruiters.",
    },
    es: {
      title: "Currículum Primer Empleo: Guía y Modelo con IA | Applin",
      description:
        "Crea un currículum sólido sin experiencia previa formal. Aprende a estructurar tus habilidades para atraer a los reclutadores.",
    },
  },
  "curriculo-transicao-de-carreira": {
    pt: {
      title: "Currículo para Transição de Carreira com IA | Applin",
      description:
        "Traduza suas habilidades transferíveis e conquistas passadas para a nova área. Use IA para alinhar seu currículo à nova vaga.",
    },
    en: {
      title: "Career Change Resume Guide & AI Optimization | Applin",
      description:
        "Translate transferable skills and past achievements for a new industry. Use AI to align your career shift resume with target jobs.",
    },
    es: {
      title: "Currículum para Cambio de Carrera con IA | Applin",
      description:
        "Traduce tus habilidades transferibles y logros anteriores a una nueva área. Usa IA para alinear tu currículum a tu nuevo objetivo.",
    },
  },
  "curriculo-em-ingles": {
    pt: {
      title: "Currículo em Inglês para Vagas Internacionais | Applin",
      description:
        "Adapte seu currículo para o padrão internacional (US/Global). Use termos corporativos em inglês e passe em filtros de empresas globais.",
    },
    en: {
      title: "English Resume Guide for Global Remote Jobs | Applin",
      description:
        "Format your resume to US/Global corporate standards. Use industry-standard English terminology to pass global ATS screeners.",
    },
    es: {
      title: "Currículum en Inglés para Trabajos Internacionales | Applin",
      description:
        "Adapta tu currículum al estándar internacional (US/Global). Usa términos corporativos en inglés y supera filtros de empresas globales.",
    },
  },
  precos: {
    pt: {
      title: "Preços | Applin",
      description: `Otimize seu currículo por apenas ${MICRO_SAAS_PRICE_LABEL}. Modelo de pagamento único por currículo adaptado com IA.`,
    },
    en: {
      title: "Pricing | Applin",
      description: "Optimize your resume with AI. Pay-per-use single transaction without recurring subscriptions.",
    },
    es: {
      title: "Precios | Applin",
      description: "Optimiza tu currículum con IA. Pago único por currículo adaptado sin suscripciones recurrentes.",
    },
  },
  modelos: {
    pt: {
      title: "Modelos de Currículo Profissional | Applin",
      description:
        "Explore nossos modelos profissionais de currículo: Harvard, Minimalist, Professional, LinkedIn e Modern — otimizados para ATS.",
    },
    en: {
      title: "Professional ATS Resume Templates | Applin",
      description:
        "Explore professional ATS-tested resume templates: Harvard, Minimalist, Professional, LinkedIn and Modern.",
    },
    es: {
      title: "Plantillas de Currículum Profesional ATS | Applin",
      description:
        "Explora plantillas profesionales probadas para ATS: Harvard, Minimalist, Professional, LinkedIn y Modern.",
    },
  },
  ajuda: {
    pt: {
      title: "Central de Ajuda e Dúvidas Frequentes | Applin",
      description:
        "Tire suas dúvidas sobre como funciona a adaptação de currículos por IA, pagamento, formatos de download PDF/DOCX e segurança.",
    },
    en: {
      title: "Help Center & FAQ | Applin",
      description:
        "Find answers about AI resume optimization, single payment checkout, PDF/DOCX downloads and security.",
    },
    es: {
      title: "Centro de Ayuda y Preguntas Frecuentes | Applin",
      description:
        "Resuelve tus dudas sobre adaptación de currículum con IA, pagos, descargas PDF/DOCX y seguridad.",
    },
  },
  "template-gratis": {
    pt: {
      title: "Modelo de Currículo ATS Grátis em DOCX | Applin",
      description:
        "Baixe um modelo de currículo editável em DOCX, limpo para sistemas ATS, e use como base para candidaturas mais claras.",
    },
    en: {
      title: "Free ATS Resume Template in DOCX | Applin",
      description:
        "Download an editable DOCX resume template built with clean ATS-friendly structure for clearer job applications.",
    },
    es: {
      title: "Plantilla de Currículum ATS Gratis en DOCX | Applin",
      description:
        "Descarga una plantilla editable en DOCX con estructura limpia para ATS y úsala como base para postulaciones más claras.",
    },
  },
  termos: {
    pt: {
      title: "Termos de Uso | Applin",
      description: "Termos e condições para uso da plataforma Applin.",
    },
    en: {
      title: "Terms of Use | Applin",
      description: "Terms and conditions for using the Applin platform.",
    },
    es: {
      title: "Términos de Uso | Applin",
      description: "Términos y condiciones de uso de la plataforma Applin.",
    },
  },
  privacidade: {
    pt: {
      title: "Política de Privacidade | Applin",
      description: "Saiba como o Applin coleta, usa e protege seus dados.",
    },
    en: {
      title: "Privacy Policy | Applin",
      description: "Learn how Applin collects, uses, and protects your data.",
    },
    es: {
      title: "Política de Privacidad | Applin",
      description: "Conoce cómo Applin recopila, usa y protege tus datos.",
    },
  },
  reembolso: {
    pt: {
      title: "Política de Reembolso | Applin",
      description:
        "Conheça a política de reembolso do Applin. Garantia incondicional de 7 dias para compras de otimização de currículo.",
    },
    en: {
      title: "Refund Policy | Applin",
      description:
        "Learn about Applin's refund policy. Unconditional 7-day guarantee for resume optimization purchases.",
    },
    es: {
      title: "Política de Reembolso | Applin",
      description:
        "Conoce la política de reembolso de Applin. Garantía incondicional de 7 días para compras de optimización de currículum.",
    },
  },
};

export function buildInstitutionalMetadata(routeId: InstitutionalRouteId, locale: RouteUiLanguage): Metadata {
  const content = INSTITUTIONAL_METADATA_MAP[routeId][locale];
  const canonicalPath = INSTITUTIONAL_ROUTE_MAP[routeId][locale];
  const alternates = getInstitutionalRouteAlternates(routeId);

  const ogLocaleMap: Record<RouteUiLanguage, string> = {
    pt: "pt_BR",
    en: "en_US",
    es: "es_ES",
  };

  return {
    metadataBase: new URL("https://applin.com.br"),
    title: content.title,
    description: content.description,
    ...(content.keywords ? { keywords: content.keywords } : {}),
    alternates: {
      canonical: canonicalPath,
      languages: alternates,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: content.title,
      description: content.description,
      url: canonicalPath,
      type: "website",
      siteName: "Applin",
      locale: ogLocaleMap[locale],
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: content.title,
      description: content.description,
      images: [ogImage],
    },
  };
}
