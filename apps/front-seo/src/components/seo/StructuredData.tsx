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

interface StructuredDataProps {
  data: unknown;
}

export function buildEditorialHomeStructuredData(posts: readonly Pick<BlogPost, "slug" | "title" | "locale">[] = []) {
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
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/#collection`,
        url: `${SITE_URL}/`,
        name: "Applin — Portal de Carreira e Empregabilidade",
        description: "Conteúdo editorial sobre currículo, carreira, emprego e empregabilidade.",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        hasPart: posts.map((post) => ({
          "@type": "BlogPosting",
          "@id": `${getAbsoluteBlogPostUrl(post)}#article`,
          url: getAbsoluteBlogPostUrl(post),
          name: post.title,
        })),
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
          name: post.category,
          item: `${SITE_URL}/#${post.cluster}`,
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
