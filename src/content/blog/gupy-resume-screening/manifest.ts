import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "gupy-resume-screening",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "como-passar-na-gupy-dicas-curriculo",
      primaryTopicId: "gupy",
      status: "published",
      title: "Como passar na Gupy: currículo com mais aderência para a triagem",
      media: {
        coverHorizontal: "https://cdn.applin.com.br/blog/articles/gupy-resume-screening/cover-horizontal.webp",
        coverSquare: "https://cdn.applin.com.br/blog/articles/gupy-resume-screening/cover-square.webp",
        coverAlt: "Como passar na Gupy: currículo com mais aderência para a triagem",
      },
      description:
        "Entenda como a Gupy ordena perfis, como melhorar aderência sem burlar o sistema e como preparar currículo e cadastro com palavras-chave reais da vaga.",
      excerpt:
        "Dicas práticas para melhorar a leitura do currículo e o preenchimento do perfil na Gupy sem promessas falsas de aprovação automática.",
      category: "Gupy & Plataformas",
      cluster: "plataformas-recrutamento",
      searchIntent: "informational",
      primaryQuestion: "Como melhorar a aderência do currículo e do perfil na Gupy?",
      editorial: {
        source: "legacy",
        priority: "A",
        primaryKeyword: "curriculo gupy",
        secondaryKeywords: [],
        contentRole: "pillar",
        targetMarket: "BR",
      },
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      persona: "gupy",
      relatedArticleIds: ["ats-resume-basics", "simple-professional-resume"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-07-24",
      reviewedAt: "2026-07-24",
      readingTime: "10 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Para melhorar sua aderência na Gupy, mantenha o perfil completo, use o mesmo idioma da vaga, descreva experiências com ferramentas e resultados, prefira estrutura simples e revise o arquivo importado. A Gupy organiza perfis por compatibilidade, mas a decisão final continua com pessoas recrutadoras.",
      tags: ["como passar na gupy", "gupy curriculo", "triagem gupy", "ats gupy"],
      keyTakeaways: [
        "A Gupy informa que sua tecnologia prioriza perfis aderentes, mas não elimina automaticamente candidatos apenas por palavra-chave.",
        "Perfil preenchido dentro da plataforma, habilidades e experiências claras pesam tanto quanto o arquivo anexado.",
        "Use termos da vaga no contexto de experiências reais, sem copiar a descrição inteira ou inventar competências.",
      ],
      faq: [
        {
          question: "A Gupy reprova automaticamente candidatos pelo currículo?",
          answer:
            "A própria Gupy afirma que sua ordenação não elimina automaticamente candidatos; ela prioriza perfis mais aderentes para análise do recrutador.",
        },
        {
          question: "Qual o melhor formato de arquivo para enviar na Gupy?",
          answer:
            "A Gupy recomenda DOC/DOCX para importação em alguns fluxos e, se for usar PDF, prefere modelos simples, como o PDF exportado do LinkedIn, sempre revisando os campos importados.",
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
      ],
    },
  },
});
