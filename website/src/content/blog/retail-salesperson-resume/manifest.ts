import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "retail-salesperson-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-vendedor-de-loja",
      status: "draft",
      title: "Currículo para vendedor de loja sem inventar metas",
      description: "Mostre abordagem, atendimento, reposição, pós-venda e resultados reais no currículo de vendedor de loja sem inventar metas.",
      excerpt: "Mostre atendimento, produtos, estoque e resultados reais no currículo de vendedor de loja.",
      category: "Profissões e ofícios",
      cluster: "profissoes-oficios",
      searchIntent: "informational",
      primaryQuestion: "Como fazer um currículo para vendedor de loja sem inventar metas?",
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: ["simple-professional-resume", "general-services-resume", "ats-resume-basics"],
      updatedAt: "2026-08-11",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer: "Um currículo de vendedor de loja deve explicar como você atendia, entendia necessidades, apresentava produtos, cuidava do estoque e acompanhava o pós-venda. Metas, ticket, CRM e resultados numéricos só entram quando você conhece os fatos e consegue explicá-los.",
      tags: ["currículo vendedor de loja", "habilidades vendedor", "atendimento ao cliente"],
      faq: [{ question: "Posso falar de resultado sem número?", answer: "Sim, descreva escopo, frequência, processo ou mudança observável." }, { question: "Preciso colocar foto?", answer: "Somente quando houver pedido explícito." }],
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f9d568185b696dfb46420c738",
        priority: "B",
        primaryKeyword: "currículo vendedor de loja",
        secondaryKeywords: ["objetivo vendedor currículo", "habilidades vendedor de loja", "resultados de vendas currículo", "atendimento ao cliente currículo"],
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
