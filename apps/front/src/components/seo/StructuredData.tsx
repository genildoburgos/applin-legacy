import ptLocale from "@/i18n/locales/pt.json";
import { MICRO_SAAS_PRICE, MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";
import type { BlogPost } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS, getAbsoluteBlogPostUrl, getBlogHubPath } from "@/lib/seo/blog";

const SITE_URL = "https://applin.com.br";
const LOGO_URL = `${SITE_URL}/images/logo-full.png`;

const socialProfiles = [
  "https://www.linkedin.com/company/applin-ia",
  "https://www.instagram.com/applin.ia/",
  "https://www.tiktok.com/@applin.ia",
  "https://www.youtube.com/@applin_ia",
  "https://www.facebook.com/applin.ia/",
] as const;

const faqQuestionNumbers = [1, 7, 11, 8, 9, 4, 3, 2, 12] as const;

type FaqQuestionNumber = (typeof faqQuestionNumbers)[number];

interface FaqLocale {
  faq: Record<`q${FaqQuestionNumber}` | `a${FaqQuestionNumber}`, string>;
}

interface StructuredDataProps {
  data: unknown;
}

function replacePricePlaceholders(value: string): string {
  return value.replace(/__PRICE_BRL_COMMA__/g, MICRO_SAAS_PRICE_LABEL);
}

function getFaqEntry(num: FaqQuestionNumber) {
  const faq = (ptLocale as FaqLocale).faq;

  return {
    "@type": "Question",
    name: replacePricePlaceholders(faq[`q${num}`]),
    acceptedAnswer: {
      "@type": "Answer",
      text: replacePricePlaceholders(faq[`a${num}`]),
    },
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

export function buildCurriculoComIaStructuredData() {
  const pageUrl = `${SITE_URL}/curriculo-com-ia`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "@id": `${pageUrl}#software`,
        name: "Applin - Curriculo com IA",
        description:
          "Aplicacao web para adaptar curriculos a vagas especificas com IA, score ATS, preview gratuito e download em PDF e DOCX.",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: pageUrl,
        offers: {
          "@type": "Offer",
          price: MICRO_SAAS_PRICE.toFixed(2),
          priceCurrency: "BRL",
          description: `Pagamento unico por curriculo. Preview e analise gratuitos. Download por ${MICRO_SAAS_PRICE_LABEL}.`,
          availability: "https://schema.org/InStock",
          url: pageUrl,
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: faqQuestionNumbers.map(getFaqEntry),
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
    datePublished: post.publishedAt,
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
      "@id": `${SITE_URL}/#organization`,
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
