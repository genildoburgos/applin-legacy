import type { Metadata } from "next";

export type BlogPostStatus = "draft" | "published";
export type BlogSearchIntent = "informational" | "commercial-investigation";
export type BlogLocale = "pt-BR" | "en-US" | "es";
export type BlogCluster =
  | "ats-fundamentos"
  | "formatacao-legibilidade"
  | "palavras-chave"
  | "plataformas-recrutamento"
  | "carreira";
export type BlogCommercialTarget =
  | "/canvas"
  | "/curriculo-com-ia"
  | "/curriculo-ats-gupy"
  | "/curriculo-programador-junior"
  | "/curriculo-para-estagio"
  | "/curriculo-primeiro-emprego"
  | "/curriculo-transicao-de-carreira"
  | "/curriculo-em-ingles"
  | "/lp/template-gratis";

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogSource {
  title: string;
  publisher?: string;
  url: string;
  accessedAt?: string;
}

export interface BlogPost {
  slug: string;
  status: BlogPostStatus;
  title: string;
  description: string;
  excerpt: string;
  category: string;
  cluster: BlogCluster;
  searchIntent: BlogSearchIntent;
  primaryQuestion: string;
  locale: BlogLocale;
  commercialTarget: BlogCommercialTarget;
  recommendedOn: readonly BlogCommercialTarget[];
  relatedSlugs: readonly string[];
  publishedAt: string;
  updatedAt: string;
  reviewedAt?: string;
  readingTime: string;
  authorName: string;
  heroAnswer: string;
  tags: readonly string[];
  keyTakeaways?: readonly string[];
  sources?: readonly BlogSource[];
  faq?: readonly BlogFaqItem[];
}

export interface BlogRegistryValidationResult {
  valid: boolean;
  errors: readonly string[];
}

export const BLOG_BASE_PATH = "/blog";
export const BLOG_CANONICAL_URL = "https://applin.com.br/blog";
export const SITE_URL = "https://applin.com.br";

const BLOG_ARTICLE_OG_IMAGE_BASE_PATH = "/blog";
const kebabCasePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;
const validCommercialTargets = [
  "/canvas",
  "/curriculo-com-ia",
  "/curriculo-ats-gupy",
  "/curriculo-programador-junior",
  "/curriculo-para-estagio",
  "/curriculo-primeiro-emprego",
  "/curriculo-transicao-de-carreira",
  "/curriculo-em-ingles",
  "/lp/template-gratis",
] as const satisfies readonly BlogCommercialTarget[];

export const blogPosts = [
  {
    slug: "curriculo-ats-o-que-e",
    status: "published",
    title: "Currículo ATS: o que é e como preparar o seu para sistemas de recrutamento",
    description:
      "Entenda o que é currículo ATS, por que recrutadores usam filtros automáticos e como estruturar seu currículo com clareza, palavras-chave e conteúdo verificável.",
    excerpt:
      "Um guia introdutório para candidatos que precisam passar por filtros ATS sem exageros, promessas falsas ou otimização artificial.",
    category: "Currículo ATS",
    cluster: "ats-fundamentos",
    searchIntent: "informational",
    primaryQuestion: "O que é currículo ATS e como preparar um currículo para sistemas de recrutamento?",
    locale: "pt-BR",
    commercialTarget: "/canvas",
    recommendedOn: ["/curriculo-com-ia"],
    relatedSlugs: [],
    publishedAt: "2026-07-23",
    updatedAt: "2026-07-23",
    reviewedAt: "2026-07-23",
    readingTime: "5 min",
    authorName: "Equipe Applin",
    heroAnswer:
      "Currículo ATS é um currículo escrito e formatado para ser lido com clareza por sistemas de recrutamento. A base é usar estrutura simples, termos compatíveis com a vaga e informações profissionais verdadeiras, sem esconder palavras-chave ou inventar experiências.",
    tags: ["currículo ATS", "SEO para currículo", "AEO", "recrutamento"],
    faq: [
      {
        question: "Currículo ATS precisa ser sem design?",
        answer:
          "Não necessariamente. O ponto principal é manter hierarquia clara, texto selecionável e seções fáceis de interpretar por sistemas e recrutadores.",
      },
      {
        question: "Posso repetir palavras-chave da vaga no currículo?",
        answer:
          "Sim, desde que elas descrevam competências e experiências reais. Repetição artificial pode prejudicar a leitura humana e a credibilidade do candidato.",
      },
      {
        question: "PDF funciona em ATS?",
        answer:
          "PDF costuma funcionar quando o texto é selecionável e a estrutura é simples. Arquivos escaneados ou com texto em imagem podem dificultar a extração automática.",
      },
    ],
  },
] as const satisfies readonly BlogPost[];

export type BlogPostSlug = (typeof blogPosts)[number]["slug"];

export type BlogStaticParam = {
  slug: string;
};

export function getPublishedBlogPosts(posts: readonly BlogPost[] = blogPosts): BlogPost[] {
  return [...posts]
    .filter((post) => post.status === "published")
    .sort((current, next) => next.publishedAt.localeCompare(current.publishedAt));
}

export function getBlogPostBySlug(slug: string, posts: readonly BlogPost[] = blogPosts): BlogPost | undefined {
  return posts.find((post) => post.slug === slug);
}

export function getRelatedBlogPosts(slug: string, posts: readonly BlogPost[] = blogPosts): BlogPost[] {
  const post = getBlogPostBySlug(slug, posts);

  if (!post || post.status !== "published") {
    return [];
  }

  return post.relatedSlugs
    .filter((relatedSlug, index, slugs) => relatedSlug !== slug && slugs.indexOf(relatedSlug) === index)
    .map((relatedSlug) => getBlogPostBySlug(relatedSlug, posts))
    .filter((relatedPost): relatedPost is BlogPost => relatedPost?.status === "published")
    .slice(0, 3);
}

export function getRecommendedBlogPosts(contextPath: BlogCommercialTarget, posts: readonly BlogPost[] = blogPosts): BlogPost[] {
  return getPublishedBlogPosts(posts)
    .filter((post) => post.recommendedOn.includes(contextPath))
    .slice(0, 3);
}

export function getBlogPostUrl(post: Pick<BlogPost, "slug">): string {
  return `${BLOG_CANONICAL_URL}/${post.slug}`;
}

export function getBlogArticleOgImagePath(post: Pick<BlogPost, "slug">): string {
  return `${BLOG_ARTICLE_OG_IMAGE_BASE_PATH}/${post.slug}/opengraph-image`;
}

export function getPublishedBlogPostStaticParams(posts: readonly BlogPost[] = blogPosts): BlogStaticParam[] {
  return getPublishedBlogPosts(posts).map((post) => ({ slug: post.slug }));
}

export function getBlogHubLastModified(posts: readonly BlogPost[] = blogPosts): string | undefined {
  return getPublishedBlogPosts(posts)
    .map((post) => post.updatedAt)
    .sort((current, next) => next.localeCompare(current))[0];
}

export function buildBlogArticleMetadata(post: BlogPost): Metadata {
  const isPublished = post.status === "published";
  const image = {
    url: isPublished ? getBlogArticleOgImagePath(post) : "/opengraph-image",
    width: 1200,
    height: 630,
    alt: `${post.title} | Blog Applin`,
  };

  return {
    title: post.title,
    description: post.description,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    robots: {
      index: isPublished,
      follow: true,
      googleBot: {
        index: isPublished,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title: post.title,
      description: post.description,
      url: `/blog/${post.slug}`,
      type: "article",
      siteName: "Applin",
      locale: post.locale.replace("-", "_"),
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.authorName],
      tags: [...post.tags],
      section: post.category,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [image],
      creator: "Applin",
      site: "Applin",
    },
    creator: "Applin",
    publisher: "Applin",
  };
}

export function validateBlogRegistry(
  posts: readonly BlogPost[] = blogPosts,
  contentSlugs: readonly string[] = [],
): BlogRegistryValidationResult {
  const errors: string[] = [];
  const slugs = new Set<string>();
  const allSlugs = new Set(posts.map((post) => post.slug));
  const contentSlugSet = new Set(contentSlugs);

  posts.forEach((post) => {
    const prefix = `blog post "${post.slug || "<empty>"}"`;

    if (slugs.has(post.slug)) {
      errors.push(`${prefix}: slug duplicado`);
    }
    slugs.add(post.slug);

    if (!kebabCasePattern.test(post.slug)) {
      errors.push(`${prefix}: slug deve usar kebab-case`);
    }
    if (!post.title.trim()) {
      errors.push(`${prefix}: title vazio`);
    }
    if (!post.description.trim()) {
      errors.push(`${prefix}: description vazia`);
    }
    if (!post.heroAnswer.trim()) {
      errors.push(`${prefix}: heroAnswer vazio`);
    }
    if (!post.cluster) {
      errors.push(`${prefix}: cluster ausente`);
    }
    if (!post.searchIntent) {
      errors.push(`${prefix}: searchIntent ausente`);
    }
    if (!isValidDate(post.publishedAt)) {
      errors.push(`${prefix}: publishedAt deve estar em YYYY-MM-DD`);
    }
    if (!isValidDate(post.updatedAt)) {
      errors.push(`${prefix}: updatedAt deve estar em YYYY-MM-DD`);
    }
    if (post.reviewedAt && !isValidDate(post.reviewedAt)) {
      errors.push(`${prefix}: reviewedAt deve estar em YYYY-MM-DD`);
    }
    if (isValidDate(post.publishedAt) && isValidDate(post.updatedAt) && post.updatedAt < post.publishedAt) {
      errors.push(`${prefix}: updatedAt anterior a publishedAt`);
    }
    if (post.reviewedAt && isValidDate(post.reviewedAt) && isValidDate(post.updatedAt) && post.reviewedAt < post.updatedAt) {
      errors.push(`${prefix}: reviewedAt anterior a updatedAt`);
    }
    if (!validCommercialTargets.includes(post.commercialTarget)) {
      errors.push(`${prefix}: commercialTarget invalido`);
    }

    post.recommendedOn.forEach((path) => {
      if (!validCommercialTargets.includes(path)) {
        errors.push(`${prefix}: recommendedOn invalido (${path})`);
      }
    });

    const relatedSlugs = new Set<string>();
    post.relatedSlugs.forEach((relatedSlug) => {
      if (relatedSlug === post.slug) {
        errors.push(`${prefix}: relatedSlugs relaciona o artigo consigo mesmo`);
      }
      if (relatedSlugs.has(relatedSlug)) {
        errors.push(`${prefix}: relatedSlugs duplicado (${relatedSlug})`);
      }
      if (!allSlugs.has(relatedSlug)) {
        errors.push(`${prefix}: relatedSlug inexistente (${relatedSlug})`);
      }
      relatedSlugs.add(relatedSlug);
    });

    if (post.status === "published" && !contentSlugSet.has(post.slug)) {
      errors.push(`${prefix}: artigo published sem conteudo registrado`);
    }
    if (post.status === "published" && (!post.cluster || !post.searchIntent)) {
      errors.push(`${prefix}: artigo published sem cluster ou intencao definida`);
    }
  });

  contentSlugs.forEach((contentSlug) => {
    if (!allSlugs.has(contentSlug)) {
      errors.push(`blog content "${contentSlug}": conteudo registrado sem artigo correspondente`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}

function isValidDate(value: string): boolean {
  if (!isoDatePattern.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}
