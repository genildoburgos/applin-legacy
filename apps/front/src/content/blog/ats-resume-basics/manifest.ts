import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "ats-resume-basics",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-ats-o-que-e",
      status: "published",
      title: "Currículo ATS: o que é e como preparar o seu para sistemas de recrutamento",
      media: {
        coverHorizontal: "/images/blog/articles/ats-resume-basics/cover-horizontal.webp",
        coverSquare: "/images/blog/articles/ats-resume-basics/cover-square.webp",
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
      commercialTarget: "/canvas",
      recommendedOn: ["/curriculo-com-ia"],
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
    "en-US": {
      contentLoader: () => import("./en").then((module) => module.default),
      slug: "what-is-an-ats-resume",
      status: "published",
      title: "What is an ATS resume and how to make yours easier to parse",
      media: {
        coverHorizontal: "/images/blog/articles/ats-resume-basics/cover-horizontal.webp",
        coverSquare: "/images/blog/articles/ats-resume-basics/cover-square.webp",
        coverAlt: "What is an ATS resume and how to make yours easier to parse",
      },
      description:
        "Learn what an ATS resume is, how recruiting systems read resumes and how to use clear structure, truthful keywords and readable formatting.",
      excerpt:
        "A practical introduction for candidates who want a resume that works for ATS software and human recruiters without keyword stuffing.",
      category: "ATS Resume",
      cluster: "ats-fundamentos",
      searchIntent: "informational",
      primaryQuestion: "What is an ATS resume and how do you prepare one?",
      editorial: {
        source: "legacy",
        priority: "A",
        primaryKeyword: "curriculo ats",
        secondaryKeywords: [],
        contentRole: "pillar",
        targetMarket: "US",
      },
      commercialTarget: "/canvas",
      recommendedOn: ["/curriculo-com-ia"],
      relatedArticleIds: ["simple-professional-resume", "ai-resume-writing"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-07-24",
      reviewedAt: "2026-07-24",
      readingTime: "9 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "An ATS resume is written and formatted so recruiting software can parse it clearly. Use a simple structure, truthful job keywords and selectable text while keeping the document persuasive for human recruiters.",
      tags: ["ATS resume", "resume keywords", "applicant tracking system", "recruiting"],
      keyTakeaways: [
        "ATS stands for Applicant Tracking System, software used to organize and parse job applications.",
        "One-column layouts, selectable text and standard section names reduce parsing errors.",
        "Use job keywords naturally inside truthful experience descriptions instead of stuffing terms.",
      ],
      faq: [
        {
          question: "Does an ATS resume need to have no design?",
          answer:
            "No. The important point is clear hierarchy, selectable text and sections that both systems and recruiters can understand.",
        },
        {
          question: "Can I repeat job keywords in my resume?",
          answer:
            "Yes, when they describe real skills and experience. Artificial repetition can hurt readability and credibility.",
        },
        {
          question: "Does PDF work with ATS software?",
          answer:
            "PDF can work when text is selectable and the structure is simple. Scanned files or image-only documents can make parsing unreliable.",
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
      slug: "que-es-un-curriculum-ats",
      status: "published",
      title: "Qué es un currículum ATS y cómo prepararlo para sistemas de reclutamiento",
      media: {
        coverHorizontal: "/images/blog/articles/ats-resume-basics/cover-horizontal.webp",
        coverSquare: "/images/blog/articles/ats-resume-basics/cover-square.webp",
        coverAlt: "Qué es un currículum ATS y cómo prepararlo para sistemas de reclutamiento",
      },
      description:
        "Entiende qué es un currículum ATS, cómo leen los sistemas de reclutamiento y cómo usar estructura clara, palabras clave reales y formato legible.",
      excerpt:
        "Una introducción práctica para candidatos que quieren pasar filtros ATS sin exagerar ni rellenar palabras clave.",
      category: "Currículum ATS",
      cluster: "ats-fundamentos",
      searchIntent: "informational",
      primaryQuestion: "Qué es un currículum ATS y cómo se prepara?",
      editorial: {
        source: "legacy",
        priority: "A",
        primaryKeyword: "curriculo ats",
        secondaryKeywords: [],
        contentRole: "pillar",
        targetMarket: "LATAM",
      },
      commercialTarget: "/canvas",
      recommendedOn: ["/curriculo-com-ia"],
      relatedArticleIds: ["simple-professional-resume", "ai-resume-writing"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-07-24",
      reviewedAt: "2026-07-24",
      readingTime: "9 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Un currículum ATS está escrito y formateado para que un software de reclutamiento pueda leerlo con claridad. La base es estructura simple, palabras clave verdaderas de la vacante y texto seleccionable, sin inventar experiencia.",
      tags: ["currículum ATS", "palabras clave currículum", "Applicant Tracking System", "reclutamiento"],
      keyTakeaways: [
        "ATS significa Applicant Tracking System, software usado para organizar y leer candidaturas.",
        "Los diseños de una columna, texto seleccionable y secciones estándar reducen errores de lectura.",
        "Las palabras clave deben aparecer de forma natural dentro de experiencias reales.",
      ],
      faq: [
        {
          question: "Un currículum ATS tiene que ser sin diseño?",
          answer:
            "No. Lo importante es mantener jerarquía clara, texto seleccionable y secciones fáciles de interpretar.",
        },
        {
          question: "Puedo repetir palabras clave de la vacante?",
          answer:
            "Sí, si describen competencias y experiencias reales. La repetición artificial puede perjudicar la lectura humana.",
        },
        {
          question: "PDF funciona con ATS?",
          answer:
            "Puede funcionar cuando el texto es seleccionable y la estructura es simple. Archivos escaneados o con texto en imagen dificultan la lectura.",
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
