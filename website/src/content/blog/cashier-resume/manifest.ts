import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "cashier-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-operador-de-caixa",
      status: "draft",
      title: "Currículo para operador de caixa",
      description: "Organize abertura, fechamento, pagamentos, conferência, atendimento e sistemas no currículo de operador de caixa.",
      excerpt: "Organize abertura, pagamentos, conferência e atendimento no currículo de operador de caixa.",
      category: "Profissões e ofícios",
      cluster: "profissoes-oficios",
      searchIntent: "informational",
      primaryQuestion: "Como fazer um currículo para operador de caixa?",
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: ["simple-professional-resume", "general-services-resume", "ats-resume-basics"],
      updatedAt: "2026-08-11",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer: "O currículo de operador de caixa deve mostrar as tarefas que você realmente executou, como abertura e fechamento, pagamentos, conferência, atendimento e uso de PDV. Inclua sangria, prevenção de perdas ou sistemas apenas quando fizeram parte da sua rotina.",
      tags: ["currículo operador de caixa", "currículo supermercado", "habilidades de caixa"],
      faq: [{ question: "Posso incluir experiência informal?", answer: "Sim, identificando a atividade e descrevendo tarefas reais." }, { question: "Preciso colocar foto?", answer: "Somente se a empresa pedir explicitamente." }],
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f9d568132a2a3c8ecaaace05a",
        priority: "B",
        primaryKeyword: "currículo operador de caixa",
        secondaryKeywords: ["objetivo operador de caixa", "habilidades caixa currículo", "experiência com fechamento de caixa", "currículo supermercado"],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
      },
      sources: [
        { title: "Currículo para atendente de loja", url: "https://br.indeed.com/conselho-de-carreira/curriculos-cartas-apresentacao/curriculo-atendente-loja" },
        { title: "Currículo de operador de caixa", url: "https://zety.com/br/blog/curriculo-operador-caixa" },
        { title: "Experiência profissional", url: "https://www.livecareer.com.br/curriculo/experiencia-profissional" },
      ],
    },
  },
});
