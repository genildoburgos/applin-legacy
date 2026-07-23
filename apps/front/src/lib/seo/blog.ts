export type BlogPostStatus = "draft" | "published";
export type BlogCommercialTarget = "/curriculo-com-ia" | "/canvas";

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogPost {
  slug: string;
  status: BlogPostStatus;
  title: string;
  description: string;
  excerpt: string;
  category: string;
  commercialTarget: BlogCommercialTarget;
  relatedSlugs: readonly string[];
  publishedAt: string;
  updatedAt: string;
  readingTime: string;
  authorName: string;
  heroAnswer: string;
  tags: readonly string[];
  faq?: readonly BlogFaqItem[];
}

export const BLOG_BASE_PATH = "/blog";
export const BLOG_CANONICAL_URL = "https://applin.com.br/blog";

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
    commercialTarget: "/canvas",
    relatedSlugs: [],
    publishedAt: "2026-07-23",
    updatedAt: "2026-07-23",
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
  return posts.filter((post) => post.status === "published");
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
    .filter((relatedSlug) => relatedSlug !== slug)
    .map((relatedSlug) => getBlogPostBySlug(relatedSlug, posts))
    .filter((relatedPost): relatedPost is BlogPost => relatedPost?.status === "published")
    .slice(0, 3);
}

export function getBlogPostUrl(post: BlogPost): string {
  return `${BLOG_CANONICAL_URL}/${post.slug}`;
}

export function getPublishedBlogPostStaticParams(posts: readonly BlogPost[] = blogPosts): BlogStaticParam[] {
  return getPublishedBlogPosts(posts).map((post) => ({ slug: post.slug }));
}
