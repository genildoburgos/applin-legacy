import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "ats-resume-basics",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-ats-o-que-e",
      primaryTopicId: "curriculo-ats",
      status: "published",
      title: "Currículo ATS: o que é e como preparar o seu para sistemas de recrutamento",
      media: {
        coverHorizontal: "https://cdn.applin.com.br/blog/articles/ats-resume-basics/cover-horizontal.webp",
        coverSquare: "https://cdn.applin.com.br/blog/articles/ats-resume-basics/cover-square.webp",
        coverAlt: "Currículo ATS: o que é e como preparar o seu para sistemas de recrutamento",
      },
      description:
        "Entenda o que é currículo ATS, como sistemas de recrutamento leem documentos e como estruturar seu currículo com palavras-chave reais, layout limpo e conteúdo verificável.",
      excerpt:
        "Um guia introdutório para candidatos que precisam passar por filtros ATS sem exageros, promessas falsas ou otimização artificial.",
      category: "Currículo ATS",
      cluster: "ats-fundamentos",
      searchIntent: "informational",
      primaryQuestion: "O que é currículo ATS e como preparar um currículo para sistemas de recrutamento?",
      editorial: {
        source: "legacy",
        priority: "A",
        primaryKeyword: "curriculo ats",
        secondaryKeywords: [],
        contentRole: "pillar",
        targetMarket: "BR",
      },
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      relatedArticleIds: ["simple-professional-resume", "gupy-resume-screening", "ai-resume-writing"],
      publishedAt: "2026-07-23",
      updatedAt: "2026-07-24",
      reviewedAt: "2026-07-24",
      readingTime: "10 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Currículo ATS é um currículo escrito e formatado para ser lido com clareza por sistemas de recrutamento. A base é usar estrutura simples, termos compatíveis com a vaga e informações profissionais verdadeiras, sem esconder palavras-chave ou inventar experiências.",
      tags: ["currículo ATS", "palavras-chave currículo", "Gupy", "recrutamento"],
      keyTakeaways: [
        "ATS (Applicant Tracking System) é o software usado pelo RH para triagem automática de candidatos.",
        "Prefira layouts de coluna única, texto selecionável e nomes padrão de seções.",
        "Inclua as palavras-chave exatas exigidas na vaga de forma natural dentro do contexto de suas experiências.",
      ],
      faq: [
        {
          question: "Currículo ATS precisa ser sem design?",
          answer:
            "Não necessariamente. O ponto principal é manter hierarquia clara, texto selecionável e seções fáceis de interpretar por sistemas e recrutadores.",
        },
        {
          question: "Posso repetir palavras-chave da vaga no currículo?",
          answer:
            "Sim, desde que elas descrevam competências e experiências reais. Repetição artificial pode prejudicar a leitura humana e a credibilidade do candidato.",
        },
        {
          question: "PDF funciona em ATS?",
          answer:
            "PDF costuma funcionar quando o texto é selecionável e a estrutura é simples. Arquivos escaneados ou com texto em imagem podem dificultar a extração automática.",
        },
      ],
      sources: [
        {
          title: "Como funciona a ordenação da Gupy",
          publisher: "Gupy",
          url: "https://www.gupy.io/blog-do-emprego/como-funciona-a-ordenacao-da-gupy",
          accessedAt: "2026-07-24",
        },
        {
          title: "Veja dicas e boas práticas para o seu currículo na Gupy",
          publisher: "Gupy",
          url: "https://www.gupy.io/blog-do-emprego/boas-praticas-curriculo-gupy",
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
