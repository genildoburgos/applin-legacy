import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "first-job-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-primeiro-emprego-sem-experiencia",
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
        secondaryKeywords: [],
        contentRole: "pillar",
        targetMarket: "BR",
      },
      commercialTarget: "/curriculo-primeiro-emprego",
      recommendedOn: ["/curriculo-primeiro-emprego"],
      persona: "primeiro-emprego",
      relatedArticleIds: ["simple-professional-resume", "internship-resume"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-07-24",
      reviewedAt: "2026-07-24",
      readingTime: "10 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Para o currículo de primeiro emprego ou Jovem Aprendiz, informe seu objetivo profissional direto, destaque sua escolaridade, inclua cursos livres de informática ou atendimento e mencione trabalhos voluntários ou atividades escolares.",
      tags: ["primeiro emprego", "jovem aprendiz", "currículo sem experiência", "modelo simples"],
      keyTakeaways: [
        "Informe objetivamente a vaga pretendida (ex: Auxiliar de Loja / Jovem Aprendiz).",
        "Valorize cursos profissionalizantes, trabalhos voluntários e idiomas.",
        "Envie sempre em formato PDF limpo e de fácil leitura.",
      ],
      faq: [
        {
          question: "O que colocar no objetivo para primeiro emprego?",
          answer:
            "Coloque uma frase simples citando a área desejada, por exemplo: 'Objetivo: Vaga de Jovem Aprendiz Administrativo ou Atendimento ao Cliente'.",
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
