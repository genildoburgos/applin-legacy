import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "english-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "como-fazer-curriculo-em-ingles",
      primaryTopicId: "curriculo-em-ingles",
      status: "published",
      title: "Como fazer um currículo em inglês (Resume) para vagas internacionais",
      media: {
        coverHorizontal: "https://cdn.applin.com.br/blog/articles/english-resume/cover-horizontal.webp",
        coverSquare: "https://cdn.applin.com.br/blog/articles/english-resume/cover-square.webp",
        coverAlt: "Como fazer um currículo em inglês (Resume) para vagas internacionais",
      },
      description:
        "Guia completo para elaborar um Resume em inglês no padrão internacional. Saiba quais dados pessoais geralmente são omitidos em vagas nos EUA e Canadá e veja lista de Action Verbs.",
      excerpt:
        "Regras de formatação, adaptação de termos e lista de verbos de ação para criar um currículo em inglês de alto impacto.",
      category: "Formatação & Modelos",
      cluster: "formatacao-legibilidade",
      searchIntent: "informational",
      primaryQuestion: "Como fazer um currículo em inglês no formato correto?",
      editorial: {
        source: "legacy",
        priority: "A",
        primaryKeyword: "curriculo em ingles",
        secondaryKeywords: [],
        contentRole: "pillar",
        targetMarket: "BR",
      },
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      persona: "ingles",
      relatedArticleIds: ["simple-professional-resume", "junior-developer-resume", "ai-resume-writing"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-08-04",
      reviewedAt: "2026-08-04",
      readingTime: "13 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Um currículo em inglês (Resume) deve ter de 1 a 2 páginas e, para vagas nos EUA e Canadá, geralmente é recomendado omitir foto, idade, gênero e estado civil para reduzir vieses e seguir as práticas locais de recrutamento. Cada ponto de experiência deve começar com um Action Verb no passado.",
      tags: ["currículo em inglês", "resume", "trabalho remoto", "vagas internacionais"],
      keyTakeaways: [
        "Para vagas nos EUA e Canadá, geralmente omitir foto, idade, gênero e estado civil para reduzir vieses e seguir práticas locais de recrutamento.",
        "Inicie bullet points com Action Verbs fortes (Led, Developed, Optimized, Managed).",
        "Adapte os nomes de cargos e cursos para os equivalentes corporativos em inglês.",
        "Evite tradução literal do português. Adapte a estrutura para o padrão de resume americano/canadense.",
        "Professional Summary substitui o Objetivo genérico e deve focar no que você oferece, não no que busca.",
      ],
      faq: [
        {
          question: "Qual a diferença entre Resume e CV em inglês?",
          answer:
            "Nos EUA e Canadá, Resume é o documento curto de 1 a 2 páginas para vagas corporativas, enquanto CV é reservado para carreiras acadêmicas.",
        },
        {
          question: "Devo traduzir meu cargo literalmente para o inglês?",
          answer:
            "Não. Adapte para o equivalente mais comum no mercado internacional, preservando o nível de senioridade. Analista Júnior pode virar Junior Analyst, não Assistant Analyzer.",
        },
        {
          question: "Posso usar o mesmo currículo em inglês para EUA e Europa?",
          answer:
            "Depende. EUA e Canadá seguem formato resume sem foto. Em partes da Europa (Alemanha, França), foto e dados pessoais podem ser esperados. Adapte ao mercado-alvo.",
        },
      ],
      sources: [
        {
          title: "Prohibited Employment Policies/Practices",
          publisher: "U.S. Equal Employment Opportunity Commission",
          url: "https://www.eeoc.gov/prohibited-employment-policiespractices",
          accessedAt: "2026-07-24",
        },
        {
          title: "Pre-Employment Inquiries and Gender",
          publisher: "U.S. Equal Employment Opportunity Commission",
          url: "https://www.eeoc.gov/pre-employment-inquiries-and-gender",
          accessedAt: "2026-07-24",
        },
        {
          title: "Harvard College Guide to Creating a Strong Resume",
          publisher: "Harvard FAS Mignone Center for Career Success",
          url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
          accessedAt: "2026-07-24",
        },
      ],
    },
  },
});
