import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "resume-results-without-numbers",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "resultados-no-curriculo-sem-numeros",
      status: "draft",
      title: "Resultados no currículo quando você não tem números",
      description: "Mostre impacto no currículo usando escopo, frequência, qualidade, autonomia e mudanças observáveis sem fabricar métricas.",
      excerpt: "Mostre impacto profissional com escopo, qualidade e mudanças observáveis, sem fabricar métricas.",
      category: "Formatação e legibilidade",
      cluster: "formatacao-legibilidade",
      searchIntent: "informational",
      primaryQuestion: "Como mostrar resultados no currículo sem ter números?",
      commercialTarget: "/canvas",
      recommendedOn: ["/canvas"],
      relatedArticleIds: ["simple-professional-resume", "write-strong-resume-bullets", "informal-work-resume"],
      updatedAt: "2026-08-11",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer: "Você pode demonstrar impacto sem inventar percentuais usando escopo, frequência, complexidade, qualidade, autonomia, confiança e mudanças observáveis. O currículo deve explicar o que mudou ou qual responsabilidade foi exercida, sempre com uma afirmação que você consiga sustentar em uma conversa.",
      tags: ["resultados no currículo sem números", "conquistas profissionais", "impacto no currículo"],
      faq: [{ question: "Resultado sem número ainda é resultado?", answer: "Sim, quando a mudança, o escopo ou a qualidade podem ser explicados com fatos observáveis." }, { question: "Devo retirar todos os números?", answer: "Não. Retire apenas os números que você não consegue confirmar; mantenha dados reais e relevantes." }],
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f9d56819993c8d62a5980bca1",
        priority: "A",
        primaryKeyword: "resultados no currículo sem números",
        secondaryKeywords: ["conquistas profissionais sem métricas", "realizações currículo exemplos", "como mostrar impacto no currículo", "currículo sem resultados numéricos"],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
      },
      sources: [
        { title: "Quantify achievements without numbers", url: "https://resumeleap.app/blog/how-to-quantify-achievements-without-numbers" },
        { title: "Create a Strong Resume", url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/" },
        { title: "Experiência profissional", url: "https://www.livecareer.com.br/curriculo/experiencia-profissional" },
      ],
    },
  },
});
