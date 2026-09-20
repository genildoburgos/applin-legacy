import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "production-assistant-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-auxiliar-de-producao",
      primaryTopicId: "curriculo-auxiliar-de-producao",
      status: "published",
      title: "Currículo para auxiliar de produção",
      media: { coverHorizontal: "https://cdn.applin.com.br/blog/articles/production-assistant-resume/cover-horizontal.webp", coverSquare: "https://cdn.applin.com.br/blog/articles/production-assistant-resume/cover-square.webp", coverAlt: "Currículo para auxiliar de produção" },
      description:
        "Organize linha, máquinas, inspeção, embalagem, abastecimento, qualidade, 5S e segurança no currículo de auxiliar de produção.",
      excerpt:
        "Apresente linha, processos, qualidade e segurança no currículo de auxiliar de produção.",
      category: "Profissões e ofícios",
      cluster: "profissoes-oficios",
      searchIntent: "informational",
      primaryQuestion: "Como fazer um currículo para auxiliar de produção?",
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: [
        "simple-professional-resume",
        "general-services-resume",
        "ats-resume-basics",
      ],
      updatedAt: "2026-09-07",
      publishedAt: "2026-09-07",
      reviewedAt: "2026-09-07",
      readingTime: "6 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "O currículo de auxiliar de produção deve mostrar em que etapa da operação você atuou e quais processos realmente conhecia. Linha, máquinas, inspeção, embalagem, abastecimento, 5S, qualidade e segurança podem aparecer quando fazem parte da experiência, sem inventar volume ou produtividade.",
      tags: [
        "currículo auxiliar de produção",
        "produção industrial",
        "5S no currículo",
      ],
      faq: [
        {
          question: "Preciso ter 5S no currículo?",
          answer:
            "Inclua somente se teve contato real com a prática ou treinamento.",
        },
        {
          question: "Posso escrever sem carteira assinada?",
          answer:
            "Sim, identifique a atividade e descreva o trabalho verdadeiro.",
        },
      ],
      editorial: {
        source: "internal",        priority: "B",
        primaryKeyword: "currículo auxiliar de produção",
        secondaryKeywords: [
          "currículo produção industrial",
          "objetivo auxiliar de produção",
          "habilidades produção currículo",
          "5S no currículo",
        ],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
        serpValidatedAt: "2026-09-07",
      },
      sources: [
        {
          title: "Normas Regulamentadoras",
          publisher: "Ministério do Trabalho e Emprego",
          url: "https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/itens-para-verificar/uncategorised/normas-regulamentadoras-portugues",
          accessedAt: "2026-09-07",
        },
        {
          title: "Como fazer currículo de auxiliar de produção",
          publisher: "Indeed Brasil",
          url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/como-fazer-curriculo-auxiliar-producao",
          accessedAt: "2026-09-07",
        },
        {
          title: "Exemplo de currículo para produção",
          publisher: "Indeed Brasil",
          url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/curriculo-producao",
          accessedAt: "2026-09-07",
        },
        {
          title: "Habilidades de auxiliar de produção",
          publisher: "Indeed Brasil",
          url: "https://br.indeed.com/conselho-de-carreira/desenvolvimento-de-carreira/habilidades-auxiliar-producao",
          accessedAt: "2026-09-07",
        },
      ],
    },

  },
});
