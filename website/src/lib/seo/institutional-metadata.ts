import type { Metadata } from "next";
import type { RouteUiLanguage } from "./route-locale";
import {
  INSTITUTIONAL_ROUTE_MAP,
  type InstitutionalRouteId,
} from "./institutional-routes";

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

const INSTITUTIONAL_METADATA_MAP: Record<string, Record<string, InstitutionalContent>> = {
  home: {
    pt: {
      title: "Applin — Portal de Carreira e Empregabilidade",
      description:
        "Conteúdo editorial sobre currículo, carreira, emprego e empregabilidade. Artigos, guias e dicas para profissionais em todas as fases da vida profissional.",
      keywords: ["currículo profissional", "carreira", "emprego", "empregabilidade", "applin"],
    },
  },
  ajuda: {
    pt: {
      title: "Central de Ajuda e Dúvidas Frequentes | Applin",
      description:
        "Tire suas dúvidas sobre como funciona o Applin, formatos de download PDF/DOCX e segurança.",
    },
  },
  termos: {
    pt: {
      title: "Termos de Uso | Applin",
      description: "Termos e condições para uso da plataforma Applin.",
    },
  },
  privacidade: {
    pt: {
      title: "Política de Privacidade | Applin",
      description: "Saiba como o Applin coleta, usa e protege seus dados.",
    },
  },
  reembolso: {
    pt: {
      title: "Política de Reembolso | Applin",
      description:
        "Conheça a política de reembolso do Applin. Garantia incondicional de 7 dias.",
    },
  },
};

export function buildInstitutionalMetadata(routeId: InstitutionalRouteId, locale: RouteUiLanguage): Metadata {
  const content = INSTITUTIONAL_METADATA_MAP[routeId][locale];
  const canonicalPath = INSTITUTIONAL_ROUTE_MAP[routeId].pt;
  // Next.js resolves "/" against metadataBase as "https://applin.com.br" (no trailing
  // slash). Use the absolute URL explicitly so the canonical is consistent with the
  // sitemap and other absolute URLs across the site.
  const canonicalUrl = canonicalPath === "/" ? "https://applin.com.br/" : canonicalPath;

  return {
    metadataBase: new URL("https://applin.com.br"),
    title: content.title,
    description: content.description,
    ...(content.keywords ? { keywords: content.keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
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
      locale: "pt_BR",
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
