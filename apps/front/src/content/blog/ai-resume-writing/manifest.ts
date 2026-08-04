import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "ai-resume-writing",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "como-usar-ia-para-fazer-curriculo",
      status: "published",
      title: "Como usar Inteligência Artificial para fazer currículo sem inventar dados",
      media: {
        coverHorizontal: "/images/blog/articles/ai-resume-writing/cover-horizontal.webp",
        coverSquare: "/images/blog/articles/ai-resume-writing/cover-square.webp",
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
      commercialTarget: "/curriculo-com-ia",
      recommendedOn: ["/curriculo-com-ia", "/canvas"],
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
    "en-US": {
      contentLoader: () => import("./en").then((module) => module.default),
      slug: "how-to-use-ai-to-write-a-resume",
      status: "published",
      title: "How to use AI to write a resume without inventing details",
      media: {
        coverHorizontal: "/images/blog/articles/ai-resume-writing/cover-horizontal.webp",
        coverSquare: "/images/blog/articles/ai-resume-writing/cover-square.webp",
        coverAlt: "How to use AI to write a resume without inventing details",
      },
      description:
        "Learn how to use AI to adapt your resume to a job description, extract keywords and improve wording while keeping facts, dates and experience accurate.",
      excerpt:
        "A practical guide to using AI as a writing assistant for resumes without hallucinated achievements or generic corporate language.",
      category: "Optimization & AI",
      cluster: "palavras-chave",
      searchIntent: "informational",
      primaryQuestion: "How can you use AI to write and adapt a resume safely?",
      editorial: {
        source: "legacy",
        priority: "A",
        primaryKeyword: "curriculo com ia",
        secondaryKeywords: [],
        contentRole: "pillar",
        targetMarket: "US",
      },
      commercialTarget: "/curriculo-com-ia",
      recommendedOn: ["/curriculo-com-ia", "/canvas"],
      relatedArticleIds: ["ats-resume-basics", "simple-professional-resume"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-07-24",
      reviewedAt: "2026-07-24",
      readingTime: "9 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Use AI to read the job description, identify important keywords and rewrite your real achievements with clearer action verbs, while checking that every title, date, tool and result remains true.",
      tags: ["AI resume", "ChatGPT resume", "resume keywords", "resume optimization"],
      keyTakeaways: [
        "AI should organize and improve your real experience, not invent your career history.",
        "Avoid generic prompts that create empty corporate clichés.",
        "Check line by line that AI did not change titles, dates, tools or outcomes.",
      ],
      faq: [
        {
          question: "Can recruiters tell if a resume used AI?",
          answer:
            "If AI helps you clarify real experience, the result can simply read as a strong resume. The problem is fabricated information or generic language you cannot defend.",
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
    "es-ES": {
      contentLoader: () => import("./es").then((module) => module.default),
      slug: "como-usar-ia-para-crear-un-curriculum",
      status: "published",
      title: "Cómo usar IA para crear un currículum sin inventar datos",
      media: {
        coverHorizontal: "/images/blog/articles/ai-resume-writing/cover-horizontal.webp",
        coverSquare: "/images/blog/articles/ai-resume-writing/cover-square.webp",
        coverAlt: "Cómo usar IA para crear un currículum sin inventar datos",
      },
      description:
        "Aprende a usar IA para adaptar tu currículum a una vacante, extraer palabras clave y mejorar el texto manteniendo hechos, fechas y experiencia bajo control.",
      excerpt:
        "Guía práctica para usar IA como asistente de redacción de currículum sin logros inventados ni frases genéricas.",
      category: "Optimización e IA",
      cluster: "palavras-chave",
      searchIntent: "informational",
      primaryQuestion: "Cómo usar IA para crear y adaptar un currículum de forma segura?",
      editorial: {
        source: "legacy",
        priority: "A",
        primaryKeyword: "curriculo com ia",
        secondaryKeywords: [],
        contentRole: "pillar",
        targetMarket: "LATAM",
      },
      commercialTarget: "/curriculo-com-ia",
      recommendedOn: ["/curriculo-com-ia", "/canvas"],
      relatedArticleIds: ["ats-resume-basics", "simple-professional-resume"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-07-24",
      reviewedAt: "2026-07-24",
      readingTime: "9 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Usa IA para leer la descripción de la vacante, identificar palabras clave importantes y reescribir tus logros reales con verbos de acción más claros, verificando que cargos, fechas, herramientas y resultados sigan siendo verdaderos.",
      tags: ["IA currículum", "ChatGPT currículum", "palabras clave currículum", "optimización de currículum"],
      keyTakeaways: [
        "La IA debe organizar y mejorar experiencias reales, no inventar trayectoria.",
        "Evita prompts genéricos que generan clichés corporativos vacíos.",
        "Revisa línea por línea que la IA no cambió cargos, fechas, herramientas o resultados.",
      ],
      faq: [
        {
          question: "Los reclutadores descubren si un currículum fue hecho con IA?",
          answer:
            "Si usas IA para aclarar experiencias reales, el resultado puede leerse como un buen currículum. El problema aparece con datos inventados o lenguaje genérico que no puedes defender.",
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
