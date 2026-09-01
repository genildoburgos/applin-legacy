import type { BlogArticleDraftTranslation, BlogArticleSource } from "./types";

interface EnDraftInput {
  contentLoader: NonNullable<BlogArticleDraftTranslation["contentLoader"]>;
  slug: string;
  title: string;
  description: string;
  excerpt: string;
  category: string;
  cluster: BlogArticleDraftTranslation["cluster"];
  primaryQuestion: string;
  commercialTarget?: BlogArticleDraftTranslation["commercialTarget"];
  recommendedOn?: readonly BlogArticleDraftTranslation["commercialTarget"][];
  relatedArticleIds: readonly string[];
  primaryKeyword: string;
  secondaryKeywords: readonly string[];
  priority: "A" | "B" | "C";
  parentPillarId?: string;
  targetMarket: BlogArticleDraftTranslation["editorial"]["targetMarket"];
  notionPageId: string;
  heroAnswer: string;
  tags: readonly string[];
  keyTakeaways: readonly string[];
  faq: NonNullable<BlogArticleDraftTranslation["faq"]>;
  sources: readonly BlogArticleSource[];
  readingTime?: string;
}

export function createEnDraftTranslation(input: EnDraftInput): BlogArticleDraftTranslation {
  return {
    contentLoader: input.contentLoader,
    slug: input.slug,
    status: "draft",
    title: input.title,
    description: input.description,
    excerpt: input.excerpt,
    category: input.category,
    cluster: input.cluster,
    searchIntent: "informational",
    primaryQuestion: input.primaryQuestion,
    commercialTarget: input.commercialTarget ?? "/canvas",
    recommendedOn: input.recommendedOn ?? ["/canvas"],
    relatedArticleIds: input.relatedArticleIds,
    updatedAt: "2026-08-11",
    readingTime: input.readingTime ?? "4 min",
    authorName: "Genildo Burgos",
    heroAnswer: input.heroAnswer,
    tags: input.tags,
    keyTakeaways: input.keyTakeaways,
    faq: input.faq,
    sources: input.sources,
    editorial: {
      source: "notion",
      notionPageId: input.notionPageId,
      priority: input.priority,
      primaryKeyword: input.primaryKeyword,
      secondaryKeywords: input.secondaryKeywords,
      contentRole: "satellite",
      parentPillarId: input.parentPillarId,
      targetMarket: input.targetMarket,
    },
  };
}

export const EN_DRAFT_SOURCES = {
  harvard: { title: "Create a Strong Resume", publisher: "Harvard FAS", url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/", accessedAt: "2026-08-11" },
  canvas: { title: "Applin Canvas", publisher: "Applin", url: "https://applin.com.br/en/canvas", accessedAt: "2026-08-11" },
} as const;
interface EsDraftInput { contentLoader: NonNullable<BlogArticleDraftTranslation["contentLoader"]>; slug: string; title: string; description: string; excerpt: string; category: string; cluster: BlogArticleDraftTranslation["cluster"]; primaryQuestion: string; relatedArticleIds: readonly string[]; primaryKeyword: string; secondaryKeywords: readonly string[]; priority: "A" | "B" | "C"; parentPillarId?: string; targetMarket: BlogArticleDraftTranslation["editorial"]["targetMarket"]; notionPageId: string; heroAnswer: string; tags: readonly string[]; keyTakeaways: readonly string[]; faq: NonNullable<BlogArticleDraftTranslation["faq"]>; sources: readonly BlogArticleSource[]; readingTime?: string; commercialTarget?: BlogArticleDraftTranslation["commercialTarget"]; }
export function createEsDraftTranslation(input: EsDraftInput): BlogArticleDraftTranslation { return { contentLoader: input.contentLoader, slug: input.slug, status: "draft", title: input.title, description: input.description, excerpt: input.excerpt, category: input.category, cluster: input.cluster, searchIntent: "informational", primaryQuestion: input.primaryQuestion, commercialTarget: input.commercialTarget ?? "/canvas", recommendedOn: [input.commercialTarget ?? "/canvas"], relatedArticleIds: input.relatedArticleIds, updatedAt: "2026-08-11", readingTime: input.readingTime ?? "4 min", authorName: "Genildo Burgos", heroAnswer: input.heroAnswer, tags: input.tags, keyTakeaways: input.keyTakeaways, faq: input.faq, sources: input.sources, editorial: { source: "notion", notionPageId: input.notionPageId, priority: input.priority, primaryKeyword: input.primaryKeyword, secondaryKeywords: input.secondaryKeywords, contentRole: "satellite", parentPillarId: input.parentPillarId ?? "simple-professional-resume", targetMarket: input.targetMarket } }; }
