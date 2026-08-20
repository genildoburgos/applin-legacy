import ptLocale from "@/i18n/locales/pt.json";
import { MICRO_SAAS_PRICE, MICRO_SAAS_PRICE_LABEL, formatDynamicCurrency, getOfferPrice } from "@/lib/billing";
import type { BlogPost } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS, getAbsoluteBlogPostUrl, getBlogHubPath } from "@/lib/seo/blog";
import {
  getInstitutionalRoutePath,
  type InstitutionalRouteId,
} from "@/lib/seo/institutional-routes";
import type { RouteHtmlLang, RouteUiLanguage } from "@/lib/seo/route-locale";
import { DEFAULT_FAQ_QUESTION_IDS } from "@/components/landing/faq-config";

const SITE_URL = "https://applin.com.br";
const LOGO_URL = `${SITE_URL}/images/logo-full.png`;

const socialProfiles = [
  "https://www.linkedin.com/company/applin-ia",
  "https://www.instagram.com/applin.ia/",
  "https://www.tiktok.com/@applin.ia",
  "https://www.youtube.com/@applin_ia",
  "https://www.facebook.com/applin.ia/",
] as const;

const faqQuestionNumbers = DEFAULT_FAQ_QUESTION_IDS;

type FaqQuestionNumber = (typeof faqQuestionNumbers)[number];

interface FaqLocale {
  faq: Record<`q${FaqQuestionNumber}` | `a${FaqQuestionNumber}`, string>;
}

interface CurriculoComIaStructuredDataOptions {
  locale: RouteUiLanguage;
  routeId?: InstitutionalRouteId;
}

interface StructuredDataProps {
  data: unknown;
}

function replacePricePlaceholders(value: string, locale: RouteUiLanguage): string {
  const internationalPrice = formatDynamicCurrency("US", locale);

  return value
    .replace(/R\$[\s\S]*?—/g, `${locale === "pt" ? MICRO_SAAS_PRICE_LABEL : internationalPrice} —`)
    .replace(/R\$[^\d]*\d+(?:[,.]\d{2})?/g, locale === "pt" ? MICRO_SAAS_PRICE_LABEL : internationalPrice)
    .replace(/__PRICE_BRL_COMMA__/g, locale === "pt" ? MICRO_SAAS_PRICE_LABEL : internationalPrice)
    .replace(
      /__PRICE_BRL_DOT__/g,
      locale === "pt"
        ? new Intl.NumberFormat("en-US", { style: "currency", currency: "BRL" }).format(MICRO_SAAS_PRICE)
        : internationalPrice,
    )
    .replace(/__PRICE_USD_DOT__/g, formatDynamicCurrency("US", "en"))
    .replace(/__PRICE_USD_COMMA__/g, internationalPrice);
}

function getLocalizedFaqEntry(num: FaqQuestionNumber, locale: RouteUiLanguage) {
  const faq = (ptLocale as FaqLocale).faq;

  return {
    "@type": "Question",
    name: replacePricePlaceholders(faq[`q${num}`], locale),
    acceptedAnswer: {
      "@type": "Answer",
      text: replacePricePlaceholders(faq[`a${num}`], locale),
    },
  };
}

export function buildEditorialHomeStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Applin",
        url: SITE_URL,
        logo: { "@type": "ImageObject", url: LOGO_URL },
        sameAs: socialProfiles,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "Applin — Portal de Carreira e Empregabilidade",
        url: SITE_URL,
        description: "Conteúdo editorial sobre currículo, carreira, emprego e empregabilidade.",
        publisher: { "@id": `${SITE_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/?q={search_term_string}` },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}

export function buildHomeStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Applin",
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: LOGO_URL,
        },
        sameAs: socialProfiles,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "Applin",
        url: SITE_URL,
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
    ],
  };
}

const structuredDataLocaleMap: Record<RouteUiLanguage, RouteHtmlLang> = {
  pt: "pt-BR",
  en: "en-US",
  es: "es-ES",
};

const curriculoComIaStructuredDataContent: Record<
  RouteUiLanguage,
  {
    name: string;
    description: string;
    offerDescription: string;
  }
> = {
  pt: {
    name: "Applin - Curriculo com IA",
    description:
      "Aplicação web que ajuda candidatos a organizar experiências reais e criar uma versão profissional do currículo direcionada a uma vaga, com apoio de inteligência artificial, análise de compatibilidade e opções de download.",
    offerDescription: `Pagamento unico por curriculo. Preview e analise gratuitos. Download por ${MICRO_SAAS_PRICE_LABEL}.`,
  },
  en: {
    name: "Applin - AI Resume Builder",
    description:
      "Web application that tailors resumes to specific job descriptions with AI, ATS scoring, free preview, and PDF/DOCX download.",
    offerDescription: `Single payment per resume. Free preview and analysis. Download for ${formatDynamicCurrency("US", "en")}.`,
  },
  es: {
    name: "Applin - Creador de Curriculum con IA",
    description:
      "Aplicacion web que adapta curriculums a vacantes especificas con IA, score ATS, vista previa gratis y descarga en PDF/DOCX.",
    offerDescription: `Pago unico por curriculum. Vista previa y analisis gratis. Descarga por ${formatDynamicCurrency("US", "es")}.`,
  },
};

function getOfferForLocale(locale: RouteUiLanguage, pageUrl: string) {
  if (locale === "pt") {
    return ["PDF_ONLY", "COMPLETE"].map((offerCode) => ({
      "@type": "Offer",
      price: getOfferPrice(offerCode as "PDF_ONLY" | "COMPLETE", "BR").toFixed(2),
      priceCurrency: "BRL",
      description: curriculoComIaStructuredDataContent.pt.offerDescription,
      availability: "https://schema.org/InStock",
      url: pageUrl,
    }));
  }

  return ["PDF_ONLY", "COMPLETE"].map((offerCode) => ({
    "@type": "Offer",
    price: getOfferPrice(offerCode as "PDF_ONLY" | "COMPLETE", "US").toFixed(2),
    priceCurrency: "USD",
    description: curriculoComIaStructuredDataContent[locale].offerDescription,
    availability: "https://schema.org/InStock",
    url: pageUrl,
  }));
}

export function buildCurriculoComIaStructuredData({
  locale,
  routeId = "curriculo-com-ia",
}: CurriculoComIaStructuredDataOptions) {
  const path = getInstitutionalRoutePath(routeId, locale);
  const pageUrl = `${SITE_URL}${path}`;
  const content = curriculoComIaStructuredDataContent[locale];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "@id": `${pageUrl}#software`,
        name: content.name,
        description: content.description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: pageUrl,
        inLanguage: structuredDataLocaleMap[locale],
        offers: getOfferForLocale(locale, pageUrl),
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        inLanguage: structuredDataLocaleMap[locale],
        mainEntity: faqQuestionNumbers.map((num) => getLocalizedFaqEntry(num, locale)),
      },
    ],
  };
}

function buildApplinOrganization() {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "Applin",
    url: SITE_URL,
    logo: buildDefaultImageObject("Logo Applin"),
    sameAs: socialProfiles,
  };
}

function buildApplinWebSite() {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "Applin",
    url: SITE_URL,
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
  };
}

function buildApplinBlog(locale: BlogPost["locale"] = "pt-BR") {
  const blogUrl = `${SITE_URL}${getBlogHubPath(locale)}`;

  return {
    "@type": "Blog",
    "@id": `${blogUrl}#blog`,
    name: BLOG_LOCALE_HUB_LABELS[locale].blogName,
    url: blogUrl,
    inLanguage: locale,
    isPartOf: {
      "@id": `${SITE_URL}/#website`,
    },
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
  };
}

function buildDefaultImageObject(caption: string) {
  return {
    "@type": "ImageObject",
    url: `${SITE_URL}/opengraph-image`,
    width: 1200,
    height: 630,
    caption,
  };
}

export function buildBlogIndexStructuredData(posts: readonly BlogPost[], locale: BlogPost["locale"] = "pt-BR") {
  const blogUrl = `${SITE_URL}${getBlogHubPath(locale)}`;
  const labels = BLOG_LOCALE_HUB_LABELS[locale];

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildApplinOrganization(),
      buildApplinWebSite(),
      buildApplinBlog(locale),
      {
        "@type": "CollectionPage",
        "@id": `${blogUrl}#collection`,
        name: labels.blogName,
        url: blogUrl,
        inLanguage: locale,
        isPartOf: {
          "@id": `${blogUrl}#blog`,
        },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: posts.map((post, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: getAbsoluteBlogPostUrl(post),
            name: post.title,
          })),
        },
      },
    ],
  };
}

export function buildBlogPostingStructuredData(post: BlogPost) {
  const pageUrl = getAbsoluteBlogPostUrl(post);
  const blogUrl = `${SITE_URL}${getBlogHubPath(post.locale)}`;
  const labels = BLOG_LOCALE_HUB_LABELS[post.locale];
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const webPageId = `${pageUrl}#webpage`;
  const articleId = `${pageUrl}#article`;
  const articleNode: Record<string, unknown> = {
    "@type": "BlogPosting",
    "@id": articleId,
    headline: post.title,
    description: post.description,
    ...(post.status === "published" && post.publishedAt ? { datePublished: post.publishedAt } : {}),
    dateModified: post.updatedAt,
    inLanguage: post.locale,
    mainEntityOfPage: {
      "@id": webPageId,
    },
    image: buildDefaultImageObject(`${post.title} | Blog Applin`),
    isPartOf: {
      "@id": `${blogUrl}#blog`,
    },
    author: {
      "@type": "Person",
      name: post.authorName,
      jobTitle: labels.authorRole,
      url: "https://www.linkedin.com/in/genildo-burgos/",
      image: `${SITE_URL}/testimonials/prova-applin/Genildo-Burgos-Analista-De-Automacao.png`
    },
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    about: post.tags.map((tag) => ({
      "@type": "Thing",
      name: tag,
    })),
  };

  if (post.sources && post.sources.length > 0) {
    articleNode.citation = post.sources.map((source) => ({
      "@type": "CreativeWork",
      name: source.title,
      url: source.url,
      ...(source.publisher ? { publisher: source.publisher } : {}),
    }));
  }

  const graph: Array<Record<string, unknown>> = [
    buildApplinOrganization(),
    buildApplinWebSite(),
    buildApplinBlog(post.locale),
    {
      "@type": "WebPage",
      "@id": webPageId,
      name: post.title,
      url: pageUrl,
      inLanguage: post.locale,
      isPartOf: {
        "@id": `${SITE_URL}/#website`,
      },
      breadcrumb: {
        "@id": breadcrumbId,
      },
      mainEntity: {
        "@id": articleId,
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: labels.home,
          item: `${SITE_URL}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Blog",
          item: blogUrl,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: post.title,
          item: pageUrl,
        },
      ],
    },
    articleNode,
  ];

  if (post.faq && post.faq.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${pageUrl}#faq`,
      mainEntity: post.faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export default function StructuredData({ data }: StructuredDataProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
