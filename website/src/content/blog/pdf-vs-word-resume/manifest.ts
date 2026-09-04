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
      excerpt: "Escolha PDF ou DOCX conforme a vaga e teste legibilidade, texto selecionável e abertura.",
      category: "Formatação e legibilidade",
      cluster: "formatacao-legibilidade",
      searchIntent: "informational",
      primaryQuestion: "É melhor enviar o currículo em PDF ou Word?",
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: ["simple-professional-resume", "ats-resume-basics", "send-resume-by-whatsapp"],
      updatedAt: "2026-08-11",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer: "O formato correto é o que a vaga ou a plataforma solicita. PDF costuma preservar a apresentação quando o arquivo tem texto selecionável; DOCX pode ser necessário para edição ou importação. Confira nome, tamanho, abertura no celular e se o conteúdo pode ser selecionado antes de enviar.",
      tags: ["currículo PDF ou Word", "currículo PDF ATS", "currículo DOCX"],
      faq: [{ question: "PDF é sempre melhor para ATS?", answer: "Não. Depende da plataforma, da instrução e de como o arquivo foi gerado; texto selecionável ajuda, mas não garante o mesmo resultado." }, { question: "Devo manter uma versão em Word?", answer: "Manter uma cópia editável ajuda nas atualizações, mas o formato enviado deve seguir a instrução da vaga." }],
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
