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
      title: "Applin | Currículo Profissional para a Vaga que Você Quer",
      description:
        "Crie ou melhore seu currículo com orientação simples. Organize experiência formal, trabalho autônomo ou informal e adapte o conteúdo para a vaga que você quer.",
      keywords: ["currículo profissional", "fazer currículo", "melhorar currículo", "currículo para vaga", "trabalho informal no currículo", "trabalho autônomo no currículo", "applin"],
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
      title: "Currículo com IA para Cada Vaga | Applin",
      description:
        "Use inteligência artificial para organizar sua experiência, melhorar o texto e adaptar seu currículo à vaga. Veja a prévia antes de escolher o download.",
      keywords: ["currículo com ia", "criar currículo com ia", "melhorar currículo com ia", "adaptar currículo para vaga", "currículo profissional"],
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
  // Next.js resolves "/" against metadataBase as "https://applin.com.br" (no trailing
  // slash). Use the absolute URL explicitly so the canonical is consistent with the
  // sitemap and other absolute URLs across the site.
  const canonicalUrl = canonicalPath === "/" ? "https://applin.com.br/" : canonicalPath;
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
      canonical: canonicalUrl,
      languages: alternates,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: content.title,
      description: content.description,
      url: canonicalUrl,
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
