import { defineBlogArticle } from "../types";
import { createEnDraftTranslation } from "../internationalDraftRegistry";

export const articleManifest = defineBlogArticle({
  articleId: "resume-results-without-numbers",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "resultados-no-curriculo-sem-numeros",
      status: "draft",
      title: "Resultados no currículo quando você não tem números",
      description:
        "Mostre impacto no currículo usando escopo, frequência, qualidade, autonomia e mudanças observáveis sem fabricar métricas.",
      excerpt:
        "Mostre impacto profissional com escopo, qualidade e mudanças observáveis, sem fabricar métricas.",
      category: "Formatação e legibilidade",
      cluster: "formatacao-legibilidade",
      searchIntent: "informational",
      primaryQuestion: "Como mostrar resultados no currículo sem ter números?",
      commercialTarget: "/canvas",
      recommendedOn: ["/canvas"],
      relatedArticleIds: [
        "simple-professional-resume",
        "write-strong-resume-bullets",
        "informal-work-resume",
      ],
      updatedAt: "2026-08-11",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Você pode demonstrar impacto sem inventar percentuais usando escopo, frequência, complexidade, qualidade, autonomia, confiança e mudanças observáveis. O currículo deve explicar o que mudou ou qual responsabilidade foi exercida, sempre com uma afirmação que você consiga sustentar em uma conversa.",
      tags: [
        "resultados no currículo sem números",
        "conquistas profissionais",
        "impacto no currículo",
      ],
      faq: [
        {
          question: "Resultado sem número ainda é resultado?",
          answer:
            "Sim, quando a mudança, o escopo ou a qualidade podem ser explicados com fatos observáveis.",
        },
        {
          question: "Devo retirar todos os números?",
          answer:
            "Não. Retire apenas os números que você não consegue confirmar; mantenha dados reais e relevantes.",
        },
      ],
      editorial: {
        source: "notion",
        notionPageId: "3a76ad1f9d56819993c8d62a5980bca1",
        priority: "A",
        primaryKeyword: "resultados no currículo sem números",
        secondaryKeywords: [
          "conquistas profissionais sem métricas",
          "realizações currículo exemplos",
          "como mostrar impacto no currículo",
          "currículo sem resultados numéricos",
        ],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
      },
      sources: [
        {
          title: "Quantify achievements without numbers",
          url: "https://resumeleap.app/blog/how-to-quantify-achievements-without-numbers",
        },
        {
          title: "Create a Strong Resume",
          url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
        },
        {
          title: "Experiência profissional",
          url: "https://www.livecareer.com.br/curriculo/experiencia-profissional",
        },
      ],
    },
    "en-US": createEnDraftTranslation({
      contentLoader: () => import("./en").then((module) => module.default),
      slug: "resume-achievements-without-numbers",
      title: "Resume Achievements Without Numbers: Show Real Impact",
      description:
        "Show achievements on a resume without numbers by using scope, quality, frequency, autonomy and visible change without inventing metrics.",
      excerpt:
        "A practical guide to writing credible accomplishment bullets when exact numbers are unavailable.",
      category: "Formatting and readability",
      cluster: "formatacao-legibilidade",
      primaryQuestion: "How do you show resume achievements without numbers?",
      relatedArticleIds: [
        "simple-professional-resume",
        "write-strong-resume-bullets",
      ],
      primaryKeyword: "resume achievements without numbers",
      secondaryKeywords: [
        "resume accomplishments no metrics",
        "resume results without numbers",
        "qualitative resume achievements",
      ],
      priority: "A",
      parentPillarId: "simple-professional-resume",
      targetMarket: "INTL",
      notionPageId: "3a76ad1f9d56814eb19acde3948f2198",
      heroAnswer:
        "You can show achievement without numbers by describing scope, quality, frequency, autonomy or a visible change. Start with the action, name what you handled and explain the difference it made. Use metrics only when they are real and explainable.",
      tags: ["resume achievements", "resume bullets", "qualitative results"],
      keyTakeaways: [
        "Observable work is evidence even without a metric.",
        "Replace adjectives with actions and context.",
        "Use numbers only when you can defend them.",
      ],
      faq: [
        {
          question: "Do resume bullets need numbers?",
          answer:
            "No. Scope, quality, frequency, autonomy and completed deliverables can show contribution when exact metrics are unavailable.",
        },
        {
          question: "What can I use instead of a percentage?",
          answer:
            "Describe the task, setting, recurring process or visible change without implying a precision you did not measure.",
        },
        {
          question: "Should I remove all numbers?",
          answer:
            "No. Keep accurate numbers when they have a reliable source and match the role and date range.",
        },
      ],
      sources: [
        {
          title: "Create a Strong Resume",
          publisher: "Harvard FAS",
          url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
          accessedAt: "2026-08-11",
        },
        {
          title: "Action Verbs for Resumes",
          publisher: "Harvard OPIA",
          url: "https://hls.harvard.edu/bernard-koteen-office-of-public-interest-advising/opia-job-search-toolkit/action-verbs/",
          accessedAt: "2026-08-11",
        },
      ],
    }),
  },
});
