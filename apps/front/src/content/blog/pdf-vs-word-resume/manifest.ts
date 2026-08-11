import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "pdf-vs-word-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-pdf-ou-word",
      status: "draft",
      title: "Currículo em PDF ou Word",
      description: "Entenda quando seguir PDF ou DOCX e como conferir texto selecionável, tamanho, nome do arquivo e compatibilidade.",
      excerpt: "Um esqueleto editorial para escolher e testar o formato pedido pela vaga.",
      category: "Formatação e legibilidade",
      cluster: "formatacao-legibilidade",
      searchIntent: "informational",
      primaryQuestion: "É melhor enviar o currículo em PDF ou Word?",
      commercialTarget: "/canvas",
      recommendedOn: ["/canvas"],
      relatedArticleIds: ["simple-professional-resume", "ats-resume-basics", "send-resume-by-whatsapp"],
      updatedAt: "2026-08-11",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer: "O formato correto é o que a vaga ou a plataforma solicita. PDF costuma preservar a apresentação quando o arquivo tem texto selecionável; DOCX pode ser necessário para edição ou importação. Confira nome, tamanho, abertura no celular e se o conteúdo pode ser selecionado antes de enviar.",
      tags: ["currículo PDF ou Word", "currículo PDF ATS", "currículo DOCX"],
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f9d5681c79304edd50332395f",
        priority: "A",
        primaryKeyword: "currículo em PDF ou Word",
        secondaryKeywords: ["qual formato enviar currículo", "currículo PDF ATS", "currículo Word DOCX", "como testar currículo PDF"],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
      },
      sources: [
        { title: "Como criar currículo em PDF", url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/curriculo-pdf" },
        { title: "Unsuccessful resume parse", url: "https://support.greenhouse.io/hc/en-us/articles/200989175-Unsuccessful-resume-parse" },
        { title: "Understanding Resume Parsing", url: "https://help.lever.co/s/article/Understanding-Resume-Parsing" },
      ],
    },
  },
});
