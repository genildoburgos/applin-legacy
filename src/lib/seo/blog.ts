import type { Metadata } from "next";
import { BLOG_ARTICLES, blogPostsFromRegistry } from "@/content/blog/registry";
import { BLOG_LOCALE_CONFIG, type BlogArticleStatus, type BlogCluster, type BlogCommercialTarget, type BlogLocale, type BlogSearchIntent } from "@/content/blog/config";
import type { BlogArticleMedia } from "@/content/blog/types";
import { getBlogHubForCluster } from "@/content/blog/hubs";

export type { BlogCommercialTarget, BlogLocale };
export interface BlogSource { title: string; publisher?: string; url: string; accessedAt?: string; }
interface BlogFaqItem { question: string; answer: string; }
export interface BlogPost {
  articleId: (typeof BLOG_ARTICLES)[number]["articleId"];
  slug: string; primaryTopicId: string; status: BlogArticleStatus; title: string; description: string; excerpt: string;
  category: string; cluster: BlogCluster; searchIntent: BlogSearchIntent; primaryQuestion: string; locale: BlogLocale;
  commercialTarget: BlogCommercialTarget; recommendedOn: readonly BlogCommercialTarget[]; relatedArticleIds: readonly string[];
  publishedAt?: string; updatedAt: string; reviewedAt?: string; readingTime: string; authorName: string; heroAnswer: string;
  tags: readonly string[]; keyTakeaways?: readonly string[]; sources?: readonly BlogSource[]; faq?: readonly BlogFaqItem[];
  media?: BlogArticleMedia; persona?: string;
}

const SITE_URL = "https://applin.com.br";
export const BLOG_SITE_URL = SITE_URL;
const blogPosts = blogPostsFromRegistry as readonly BlogPost[];
export type BlogPostSlug = (typeof blogPosts)[number]["slug"];
export type BlogStaticParam = { slug: string };

export const BLOG_LOCALE_HUB_LABELS = { "pt-BR": {
  blogName: "Blog Applin", home: "Início", allGuides: "Todos os guias", searchPlaceholder: "Buscar guias por tema...", noResults: "Nenhum guia encontrado para os filtros selecionados.", clearFilters: "Limpar busca e filtros", featured: "Destaque Editorial", readFull: "Ler guia completo", read: "Ler guia", related: "Leituras relacionadas", quickAnswer: "Resposta rápida", keyTakeaways: "Principais conclusões", sources: "Fontes", faq: "Perguntas frequentes", publishedAt: "Publicado em", updatedAt: "Atualizado em", reviewedAt: "Revisado em", by: "Por", ctaTitle: "Quer testar seu currículo contra uma vaga real?", ctaDescription: "Escolha o serviço da Applin mais adequado para preparar seu currículo.", ctaLabel: "Conhecer os serviços", hubToolEyebrow: "Ferramenta gratuita de análise", hubToolTitle: "Quer testar a compatibilidade do seu currículo contra uma vaga real?", hubToolDescription: "Conheça os serviços da Applin para organizar seu currículo e preparar sua candidatura.", hubToolLabel: "Conhecer os serviços", clearSearchAria: "Limpar busca", share: "Compartilhar", shareText: "Confira este artigo", copyLink: "Copiar link", copied: "Link copiado", authorAbout: "Sobre o autor", authorPhotoAlt: "Foto de", authorRole: "Criador do Applin", authorBio: "Criou o Applin para automatizar a otimização de currículos e ajudar candidatos a estruturarem experiências reais com clareza, relevância e compatibilidade com sistemas ATS.", authorLinkedinAria: "LinkedIn de", factChecked: "Conteúdo revisado", factualReview: "Revisado e atualizado",
} } as const;

export function getBlogHubPath(locale: BlogLocale): string { return BLOG_LOCALE_CONFIG[locale].hubPath; }
export function getBlogOpenGraphLocale(locale: BlogLocale): string { return BLOG_LOCALE_CONFIG[locale].openGraphLocale; }
export function getPublishedBlogPosts(locale: BlogLocale = "pt-BR", posts: readonly BlogPost[] = blogPosts): BlogPost[] { return [...posts].filter((post) => post.locale === locale && post.status === "published").sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "")); }
export function getBlogPostBySlug(locale: BlogLocale, slug: string, posts: readonly BlogPost[] = blogPosts) { return posts.find((post) => post.locale === locale && post.slug === slug); }
export function getBlogPostByArticleId(articleId: string, locale: BlogLocale, posts: readonly BlogPost[] = blogPosts) { return posts.find((post) => post.articleId === articleId && post.locale === locale); }
export function getBlogPostUrlByArticleId(articleId: string, locale: BlogLocale = "pt-BR", posts: readonly BlogPost[] = blogPosts) { const post = getBlogPostByArticleId(articleId, locale, posts); return post ? getBlogPostUrl(post) : undefined; }
export function getBlogPostUrl(post: Pick<BlogPost, "locale" | "slug">): string { return `${getBlogHubPath(post.locale)}/${post.slug}`; }
export function getAbsoluteBlogPostUrl(post: Pick<BlogPost, "locale" | "slug">): string { return `${SITE_URL}${getBlogPostUrl(post)}`; }
export function getBlogAuthorSlug(authorName: string): string { return authorName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
export function getBlogAuthorUrl(authorName: string): string { return `${getBlogHubPath("pt-BR")}/autor/${getBlogAuthorSlug(authorName)}`; }
export function getBlogBreadcrumbHref(cluster: BlogCluster): string { return getBlogHubForCluster(cluster).path; }
export function getBlogBreadcrumb(post: Pick<BlogPost, "cluster">) { const hub = getBlogHubForCluster(post.cluster); return { label: hub.label, href: hub.path }; }
export function getBlogAuthors(locale: BlogLocale = "pt-BR", posts: readonly BlogPost[] = blogPosts): string[] { return [...new Set(getPublishedBlogPosts(locale, posts).map((post) => post.authorName))].sort(); }
export function getBlogPostsByAuthor(authorSlug: string, locale: BlogLocale = "pt-BR", posts: readonly BlogPost[] = blogPosts): BlogPost[] { return getPublishedBlogPosts(locale, posts).filter((post) => getBlogAuthorSlug(post.authorName) === authorSlug); }
export function getRelatedBlogPosts(post: BlogPost, posts: readonly BlogPost[] = blogPosts): BlogPost[] { if (post.status !== "published") return []; return post.relatedArticleIds.filter((id, i, ids) => id !== post.articleId && ids.indexOf(id) === i).map((id) => getBlogPostByArticleId(id, post.locale, posts)).filter((p): p is BlogPost => p?.status === "published").slice(0, 3); }
export function getRecommendedBlogPosts(target: BlogCommercialTarget, locale: BlogLocale = "pt-BR", posts: readonly BlogPost[] = blogPosts): BlogPost[] { return getPublishedBlogPosts(locale, posts).filter((post) => post.recommendedOn.includes(target)).slice(0, 3); }
export function getBlogArticleOgImageUrl(post: Pick<BlogPost, "locale" | "slug" | "media">): string { const cover = post.media?.coverHorizontal; if (cover?.startsWith("http")) return cover; return `${SITE_URL}${cover ?? `${getBlogPostUrl(post)}/opengraph-image`}`; }
export function getBlogStaticParams(locale: BlogLocale, posts: readonly BlogPost[] = blogPosts): BlogStaticParam[] { return getPublishedBlogPosts(locale, posts).map((post) => ({ slug: post.slug })); }
export function buildBlogArticleMetadata(post: BlogPost): Metadata { const published = post.status === "published"; const image = { url: published ? getBlogArticleOgImageUrl(post) : `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: `${post.title} | Blog Applin` }; return { metadataBase: new URL(SITE_URL), title: post.title, description: post.description, alternates: { canonical: getAbsoluteBlogPostUrl(post) }, robots: { index: published, follow: true, googleBot: { index: published, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } }, openGraph: { title: post.title, description: post.description, url: getAbsoluteBlogPostUrl(post), type: "article", siteName: "Applin", locale: getBlogOpenGraphLocale(post.locale), ...(published && post.publishedAt ? { publishedTime: post.publishedAt } : {}), modifiedTime: post.updatedAt, authors: [post.authorName], tags: [...post.tags], section: post.category, images: [image] }, twitter: { card: "summary_large_image", title: post.title, description: post.description, images: [image], creator: "Applin", site: "Applin" }, creator: "Applin", publisher: "Applin" }; }
