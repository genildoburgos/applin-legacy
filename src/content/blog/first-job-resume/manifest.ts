import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "first-job-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-primeiro-emprego-sem-experiencia",
      primaryTopicId: "primeiro-emprego",
      status: "published",
      title: "Currículo primeiro emprego: modelo simples para quem não tem experiência",
      media: {
        coverHorizontal: "/images/blog/articles/first-job-resume/cover-horizontal.webp",
        coverSquare: "/images/blog/articles/first-job-resume/cover-square.webp",
        coverAlt: "Currículo primeiro emprego: modelo simples para quem não tem experiência",
      },
      description:
        "Aprenda como fazer um currículo para primeiro emprego ou Jovem Aprendiz. Veja o que colocar, como estruturar e garantir sua oportunidade.",
      excerpt:
        "Passo a passo prático para jovens e iniciantes organizarem suas qualificações em um currículo atraente sem ter carteira assinada.",
      category: "Carreira & Nichos",
      cluster: "carreira",
      searchIntent: "informational",
      primaryQuestion: "Como fazer um currículo para primeiro emprego sem experiência?",
      editorial: {
        source: "legacy",
        priority: "A",
        primaryKeyword: "curriculo primeiro emprego",
        secondaryKeywords: [
          "jovem aprendiz currículo",
          "currículo sem experiência modelo",
          "o que colocar no currículo primeiro emprego",
        ],
        contentRole: "pillar",
        targetMarket: "BR",
      },
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      persona: "primeiro-emprego",
      relatedArticleIds: ["simple-professional-resume", "internship-resume", "informal-work-resume"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-08-04",
      reviewedAt: "2026-08-04",
      readingTime: "11 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Para o currículo de primeiro emprego ou Jovem Aprendiz, informe seu objetivo profissional direto, destaque sua escolaridade, inclua cursos livres de informática ou atendimento e mencione trabalhos voluntários ou atividades escolares.",
      tags: ["primeiro emprego", "jovem aprendiz", "currículo sem experiência", "modelo simples"],
      keyTakeaways: [
        "Informe objetivamente a vaga pretendida (ex: Auxiliar de Loja / Jovem Aprendiz).",
        "Valorize cursos profissionalizantes, trabalhos voluntários e idiomas.",
        "Envie sempre em formato PDF limpo e de fácil leitura.",
        "Vivências escolares e familiares contam quando descritas com ação concreta.",
        "O programa Jovem Aprendiz existe para formar: o recrutador avalia postura e disponibilidade, não experiência prévia.",
      ],
      faq: [
        {
          question: "O que colocar no objetivo para primeiro emprego?",
          answer:
            "Coloque uma frase simples citando a área desejada, por exemplo: 'Objetivo: Vaga de Jovem Aprendiz Administrativo ou Atendimento ao Cliente'.",
        },
        {
          question: "Posso colocar experiência de negócio familiar no currículo?",
          answer:
            "Sim. Descreva a atividade com clareza: o que fazia, por quanto tempo e com que responsabilidade. Não invente cargo CLT.",
        },
        {
          question: "Cursos online gratuitos contam no currículo?",
          answer:
            "Sim, principalmente de plataformas reconhecidas como Fundação Bradesco, Sebrae, SENAI, Google e Coursera. Cite nome, instituição, carga horária e ano.",
        },
        {
          question: "Qual o tamanho ideal do currículo para primeiro emprego?",
          answer:
            "Uma página. Não estique com espaçamento excessivo nem invente conteúdo. Meia página bem preenchida é melhor que uma página cheia de informação vazia.",
        },
      ],
      sources: [
        {
          title: "Aprendizagem Profissional",
          publisher: "Ministério do Trabalho e Emprego",
          url: "https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/aprendizagem-profissional",
          accessedAt: "2026-07-24",
        },
        {
          title: "Lei nº 10.097, de 19 de dezembro de 2000",
          publisher: "Presidência da República",
          url: "https://www.planalto.gov.br/ccivil_03/leis/l10097.htm",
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
