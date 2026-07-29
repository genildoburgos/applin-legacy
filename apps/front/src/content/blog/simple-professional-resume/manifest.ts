import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "simple-professional-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "como-fazer-curriculo-simples-e-profissional",
      status: "published",
      title: "Como fazer um currículo simples e profissional: passo a passo com exemplos",
      media: {
        coverHorizontal: "/images/blog/articles/simple-professional-resume/cover-horizontal.webp",
        coverSquare: "/images/blog/articles/simple-professional-resume/cover-square.webp",
        coverAlt: "Como fazer um currículo simples e profissional: passo a passo com exemplos",
      },
      description:
        "Aprenda como estruturar um currículo simples, limpo e profissional sem complicações. Veja o que colocar, erros a evitar e como enviar em PDF.",
      excerpt:
        "Um guia prático para candidatos que desejam organizar seu currículo de forma clara, direta e atraente para recrutadores.",
      category: "Formatação & Modelos",
      cluster: "formatacao-legibilidade",
      searchIntent: "informational",
      primaryQuestion: "Como fazer um currículo simples e profissional sem erros?",
      editorial: {
        source: "legacy",
        priority: "A",
        primaryKeyword: "curriculo simples profissional",
        secondaryKeywords: [],
        contentRole: "pillar",
        targetMarket: "BR",
      },
      commercialTarget: "/canvas",
      recommendedOn: ["/curriculo-com-ia", "/curriculo-primeiro-emprego", "/curriculo-para-estagio"],
      relatedArticleIds: ["ats-resume-basics", "first-job-resume"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-07-24",
      reviewedAt: "2026-07-24",
      readingTime: "11 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Um currículo simples e profissional deve focar em clareza: cabeçalho com dados de contato diretos, objetivo alinhado ao cargo, resumo profissional de 3 a 4 linhas, experiências em ordem cronológica inversa e formação acadêmica, tudo salvo em PDF de coluna única.",
      tags: ["currículo simples", "como fazer currículo", "primeiro emprego", "modelo de currículo"],
      keyTakeaways: [
        "Prefira layout de coluna única e texto limpo em vez de barras de progresso ou cores chamativas.",
        "Mantenha o foco no objetivo profissional e alinhe os termos do currículo ao cargo desejado.",
        "Sempre salve e envie seu arquivo em formato PDF com nome profissional (ex: Curriculo_SeuNome.pdf).",
      ],
      faq: [
        {
          question: "Qual o tamanho ideal para um currículo simples?",
          answer:
            "O tamanho ideal para profissionais em início ou meio de carreira é de 1 página (máximo 2 páginas para trajetórias muito extensas).",
        },
        {
          question: "Devo colocar foto no currículo?",
          answer:
            "No mercado brasileiro, só coloque foto se a empresa exigir expressamente no anúncio da vaga.",
        },
        {
          question: "Como colocar currículo sem experiência profissional?",
          answer:
            "Destaque projetos acadêmicos, trabalhos voluntários, cursos online e competências desenvolvidas durante seus estudos.",
        },
      ],
      sources: [
        {
          title: "Harvard College Guide to Creating a Strong Resume",
          publisher: "Harvard FAS Mignone Center for Career Success",
          url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
          accessedAt: "2026-07-24",
        },
        {
          title: "Create your Europass CV",
          publisher: "Europass",
          url: "https://europass.europa.eu/en/create-europass-cv",
          accessedAt: "2026-07-24",
        },
      ],
    },
    "en-US": {
      contentLoader: () => import("./en").then((module) => module.default),
      slug: "how-to-write-a-simple-professional-resume",
      status: "published",
      title: "How to write a simple professional resume: structure, examples and checklist",
      media: {
        coverHorizontal: "/images/blog/articles/simple-professional-resume/cover-horizontal.webp",
        coverSquare: "/images/blog/articles/simple-professional-resume/cover-square.webp",
        coverAlt: "How to write a simple professional resume: structure, examples and checklist",
      },
      description:
        "Learn how to write a clean, professional resume with a clear structure, practical examples, common mistakes and an ATS-friendly checklist.",
      excerpt:
        "A practical guide for candidates who want a clear resume that recruiters can scan quickly.",
      category: "Formatting & Templates",
      cluster: "formatacao-legibilidade",
      searchIntent: "informational",
      primaryQuestion: "How do you write a simple professional resume?",
      editorial: {
        source: "legacy",
        priority: "A",
        primaryKeyword: "curriculo simples profissional",
        secondaryKeywords: [],
        contentRole: "pillar",
        targetMarket: "US",
      },
      commercialTarget: "/canvas",
      recommendedOn: ["/curriculo-com-ia"],
      relatedArticleIds: ["ats-resume-basics", "ai-resume-writing"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-07-24",
      reviewedAt: "2026-07-24",
      readingTime: "10 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "A simple professional resume should focus on clarity: direct contact details, a focused headline or summary, reverse-chronological experience, education and verified skills in a clean one-column file.",
      tags: ["simple resume", "professional resume", "resume format", "resume template"],
      keyTakeaways: [
        "Use a clean one-column layout instead of visual skill bars or image-based text.",
        "Align the summary and keywords with the role you actually want.",
        "Send a selectable-text PDF with a professional file name.",
      ],
      faq: [
        {
          question: "How long should a simple resume be?",
          answer:
            "One page is usually enough for early career candidates. Two pages can be appropriate when experience is extensive and relevant.",
        },
        {
          question: "Should I include a photo on my resume?",
          answer:
            "For many international corporate roles, a photo is not recommended unless the job or local market explicitly expects it.",
        },
        {
          question: "How do I write a resume with little experience?",
          answer:
            "Use academic projects, volunteer work, online courses and practical tasks that show responsibility and relevant skills.",
        },
      ],
      sources: [
        {
          title: "Harvard College Guide to Creating a Strong Resume",
          publisher: "Harvard FAS Mignone Center for Career Success",
          url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
          accessedAt: "2026-07-24",
        },
        {
          title: "Create your Europass CV",
          publisher: "Europass",
          url: "https://europass.europa.eu/en/create-europass-cv",
          accessedAt: "2026-07-24",
        },
      ],
    },
    "es-ES": {
      contentLoader: () => import("./es").then((module) => module.default),
      slug: "como-hacer-un-curriculum-simple-y-profesional",
      status: "published",
      title: "Cómo hacer un currículum simple y profesional: estructura, ejemplos y checklist",
      media: {
        coverHorizontal: "/images/blog/articles/simple-professional-resume/cover-horizontal.webp",
        coverSquare: "/images/blog/articles/simple-professional-resume/cover-square.webp",
        coverAlt: "Cómo hacer un currículum simple y profesional: estructura, ejemplos y checklist",
      },
      description:
        "Aprende a crear un currículum limpio y profesional con estructura clara, ejemplos prácticos, errores comunes y checklist compatible con ATS.",
      excerpt:
        "Una guía práctica para candidatos que quieren organizar su currículum de forma clara y fácil de revisar.",
      category: "Formato y Modelos",
      cluster: "formatacao-legibilidade",
      searchIntent: "informational",
      primaryQuestion: "Cómo hacer un currículum simple y profesional?",
      editorial: {
        source: "legacy",
        priority: "A",
        primaryKeyword: "curriculo simples profissional",
        secondaryKeywords: [],
        contentRole: "pillar",
        targetMarket: "LATAM",
      },
      commercialTarget: "/canvas",
      recommendedOn: ["/curriculo-com-ia"],
      relatedArticleIds: ["ats-resume-basics", "ai-resume-writing"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-07-24",
      reviewedAt: "2026-07-24",
      readingTime: "10 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Un currículum simple y profesional debe priorizar claridad: datos de contacto directos, puesto objetivo, resumen breve, experiencia en orden cronológico inverso, formación y habilidades verificables en un archivo limpio de una columna.",
      tags: ["currículum simple", "cómo hacer currículum", "modelo de currículum", "formato de currículum"],
      keyTakeaways: [
        "Prefiere un diseño de una columna y texto limpio en vez de barras o elementos visuales.",
        "Alinea resumen y palabras clave con el puesto que buscas.",
        "Envía un PDF con texto seleccionable y nombre profesional.",
      ],
      faq: [
        {
          question: "Cuál es el tamaño ideal para un currículum simple?",
          answer:
            "Una página suele ser suficiente para perfiles iniciales. Dos páginas pueden funcionar cuando la experiencia es extensa y relevante.",
        },
        {
          question: "Debo poner foto en el currículum?",
          answer:
            "Para muchas vacantes corporativas internacionales, la foto no se recomienda salvo que la vacante o el mercado local lo pida claramente.",
        },
        {
          question: "Cómo hacer currículum con poca experiencia?",
          answer:
            "Destaca proyectos académicos, voluntariado, cursos online y tareas prácticas que muestren responsabilidad y habilidades relevantes.",
        },
      ],
      sources: [
        {
          title: "Harvard College Guide to Creating a Strong Resume",
          publisher: "Harvard FAS Mignone Center for Career Success",
          url: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
          accessedAt: "2026-07-24",
        },
        {
          title: "Create your Europass CV",
          publisher: "Europass",
          url: "https://europass.europa.eu/en/create-europass-cv",
          accessedAt: "2026-07-24",
        },
      ],
    },
  },
});
