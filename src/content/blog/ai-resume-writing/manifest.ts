import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "ai-resume-writing",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-com-ia",
      primaryTopicId: "ia-curriculo",
      status: "published",
      title: "Como usar Inteligência Artificial para fazer currículo sem inventar dados",
      type: "guide",
      media: {
        coverHorizontal: "https://cdn.applin.com.br/blog/articles/ai-resume-writing/cover-horizontal.webp",
        coverSquare: "https://cdn.applin.com.br/blog/articles/ai-resume-writing/cover-square.webp",
        coverAlt: "Como usar Inteligência Artificial para fazer currículo sem inventar dados",
      },
      description:
        "Aprenda a usar IA para otimizar seu currículo com palavras-chave reais da vaga, sem inventar dados ou usar frases genéricas.",
      excerpt:
        "Guia prático para usar IA como assistente de redação, extração de palavras-chave e revisão, mantendo fatos, datas e experiências sob controle.",
      category: "Otimização & IA",
      cluster: "palavras-chave",
      searchIntent: "informational",
      primaryQuestion: "Como usar inteligência artificial para criar e adaptar um currículo?",
      editorial: {
        source: "legacy",
        priority: "A",
        primaryKeyword: "curriculo com ia",
        secondaryKeywords: [],
        contentRole: "pillar",
        targetMarket: "BR",
      },
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: ["ats-resume-basics", "simple-professional-resume"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-08-04",
      reviewedAt: "2026-08-04",
      readingTime: "12 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Use a inteligência artificial para ler a descrição da vaga, identificar palavras-chave essenciais e reformular suas realizações com verbos de ação impactantes, sempre garantindo que todas as informações permaneçam 100% verdadeiras.",
      tags: ["IA currículo", "ChatGPT currículo", "Gemini currículo", "otimização IA"],
      keyTakeaways: [
        "A IA atua como assistente de redação e organização semântica das suas experiências reais.",
        "Evite prompts genéricos que resultam em clichês corporativos vazios.",
        "Verifique sempre se a IA não alterou cargos ou datas de forma incorreta.",
        "Prompts específicos por perfil (operacional, administrativo, tech) geram resultados mais úteis.",
        "Se não consegue explicar o que está no currículo na entrevista, a IA atrapalhou em vez de ajudar.",
      ],
      faq: [
        {
          question: "Recrutadores descobrem se o currículo foi feito com IA?",
          answer:
            "Se você usar IA para estruturar experiências reais com clareza, o recrutador verá um excelente currículo. O problema ocorre apenas quando IAs genéricas inventam dados ou usam jargões robóticos.",
        },
        {
          question: "Qual o melhor prompt para adaptar currículo a uma vaga?",
          answer:
            "Cole a vaga e o currículo, peça para comparar e listar lacunas sem inventar dados. Depois peça reescrita apenas dos trechos que precisam melhorar, preservando fatos reais.",
        },
        {
          question: "Posso usar IA para criar o currículo do zero?",
          answer:
            "Não é recomendável. A IA funciona melhor como editora de conteúdo existente. Comece com seus dados reais, depois use IA para melhorar verbos, estrutura e alinhamento com a vaga.",
        },
      ],
      sources: [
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
