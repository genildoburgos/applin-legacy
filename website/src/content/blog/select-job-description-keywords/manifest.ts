import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "select-job-description-keywords",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "como-escolher-palavras-chave-da-vaga",
      status: "draft",
      title: "Escolha palavras-chave da vaga sem copiar tudo",
      description:
        "Aprenda a separar requisitos, atividades, ferramentas e comportamentos da vaga para adaptar o currículo com honestidade.",
      excerpt:
        "Separe requisitos, atividades e ferramentas para adaptar o currículo sem copiar a vaga.",
      category: "Palavras-chave",
      cluster: "palavras-chave",
      searchIntent: "informational",
      primaryQuestion:
        "Como escolher palavras-chave da vaga para adaptar o currículo?",
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: [
        "ats-resume-basics",
        "ai-resume-writing",
        "simple-professional-resume",
      ],
      updatedAt: "2026-08-11",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Comece separando na descrição da vaga os requisitos, as atividades, as ferramentas e os comportamentos pedidos. Depois compare cada termo com sua experiência real e use apenas o que consegue demonstrar. Adaptar o currículo não significa copiar a vaga nem repetir palavras artificialmente.",
      tags: [
        "palavras-chave para currículo",
        "adaptar currículo para vaga",
        "palavras-chave ATS",
      ],
      faq: [
        {
          question: "Devo copiar exatamente as palavras da vaga?",
          answer:
            "Somente quando elas descrevem uma experiência real e cabem naturalmente no currículo.",
        },
        {
          question: "O que fazer com uma ferramenta que nunca usei?",
          answer:
            "Deixe fora ou indique apenas uma experiência transferível verdadeira; não declare domínio.",
        },
      ],
      editorial: {
        source: "internal",        priority: "B",
        primaryKeyword: "palavras-chave para currículo",
        secondaryKeywords: [
          "como adaptar currículo para vaga",
          "palavras-chave ATS",
          "keyword stuffing currículo",
          "requisitos da vaga currículo",
        ],
        contentRole: "satellite",
        parentPillarId: "ats-resume-basics",
        targetMarket: "BR",
      },
      sources: [
        {
          title: "Talent Matching",
          url: "https://support.greenhouse.io/hc/en-us/articles/41396009937307-Talent-Matching",
        },
        {
          title: "Create a Strong Resume",
          url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
        },
        {
          title: "Habilidades para currículo",
          url: "https://vagas.solides.com.br/blog/habilidades-para-curriculo/",
        },
      ],
    },

  },
});
