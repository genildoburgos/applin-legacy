import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "career-change-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-para-transicao-de-carreira",
      primaryTopicId: "transicao-de-carreira",
      status: "published",
      title: "Currículo para Transição de Carreira: como destacar habilidades transferíveis",
      media: {
        coverHorizontal: "https://cdn.applin.com.br/blog/articles/career-change-resume/cover-horizontal.webp",
        coverSquare: "https://cdn.applin.com.br/blog/articles/career-change-resume/cover-square.webp",
        coverAlt: "Currículo para Transição de Carreira: como destacar habilidades transferíveis",
      },
      description:
        "Aprenda a reestruturar seu currículo para mudar de profissão, destacando habilidades transferíveis e traduzindo experiências passadas.",
      excerpt:
        "Estratégias para profissionais experientes apresentarem sua bagagem de forma atraente ao migrar de setor.",
      category: "Carreira & Nichos",
      cluster: "carreira",
      searchIntent: "informational",
      primaryQuestion: "Como montar um currículo para mudar de área profissional?",
      editorial: {
        source: "legacy",
        priority: "A",
        primaryKeyword: "curriculo transicao de carreira",
        secondaryKeywords: [],
        contentRole: "pillar",
        targetMarket: "BR",
      },
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      persona: "transicao",
      relatedArticleIds: ["simple-professional-resume", "ai-resume-writing"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-08-04",
      reviewedAt: "2026-08-04",
      readingTime: "10 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Para a transição de carreira, faça um resumo de perfil conectando sua bagagem anterior à nova área e reescreva a descrição dos cargos antigos usando o vocabulário e as competências transferíveis da nova profissão.",
      tags: ["transição de carreira", "mudar de área", "habilidades transferíveis", "novo emprego"],
      keyTakeaways: [
        "Identifique competências transversais como liderança, comunicação e gestão de processos.",
        "Construa um resumo de perfil transparente explicando o objetivo da mudança de setor.",
        "Alinhe os termos do currículo com as palavras-chave exigidas no novo mercado.",
      ],
      faq: [
        {
          question: "Devo apagar minhas experiências antigas ao mudar de área?",
          answer:
            "Não apague. Reformule as descrições para enfatizar as atividades e habilidades que possuem relevância no novo setor.",
        },
      ],
      sources: [
        {
          title: "Harvard College Guide to Creating a Strong Resume",
          publisher: "Harvard FAS Mignone Center for Career Success",
          url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
          accessedAt: "2026-07-24",
        },
        {
          title: "Create your Europass CV",
          publisher: "Europass",
          url: "https://europass.europa.eu/en/create-europass-cv",
          accessedAt: "2026-07-24",
        },
        {
          title: "Workplace Learning Report - Skills Transformation",
          publisher: "LinkedIn",
          url: "https://learning.linkedin.com/resources/workplace-learning-report",
          accessedAt: "2026-08-04",
        },
      ],
    },
  },
});
