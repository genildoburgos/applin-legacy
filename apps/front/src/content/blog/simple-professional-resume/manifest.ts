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
        secondaryKeywords: [
          "como fazer currículo simples",
          "modelo currículo profissional",
          "currículo para primeiro emprego",
          "currículo PDF ATS",
          "verbos de ação currículo",
        ],
        contentRole: "pillar",
        targetMarket: "BR",
      },
      commercialTarget: "/canvas",
      recommendedOn: ["/curriculo-com-ia", "/curriculo-primeiro-emprego", "/curriculo-para-estagio"],
      relatedArticleIds: ["ats-resume-basics", "first-job-resume", "informal-work-resume", "self-employed-resume", "career-gap-resume"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-08-04",
      reviewedAt: "2026-08-04",
      readingTime: "14 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "Um currículo simples e profissional deve focar em clareza: cabeçalho com dados de contato diretos, objetivo alinhado ao cargo, resumo profissional de 3 a 4 linhas, experiências em ordem cronológica inversa e formação acadêmica, tudo salvo em PDF de coluna única.",
      tags: ["currículo simples", "como fazer currículo", "primeiro emprego", "modelo de currículo"],
      keyTakeaways: [
        "Prefira layout de coluna única e texto limpo em vez de barras de progresso ou cores chamativas.",
        "Mantenha o foco no objetivo profissional e alinhe os termos do currículo ao cargo desejado.",
        "Sempre salve e envie seu arquivo em formato PDF com nome profissional (ex: Curriculo_SeuNome.pdf).",
        "Use a fórmula Ação + Contexto + Resultado em cada bullet de experiência para mostrar entregas, não apenas responsabilidades.",
        "Espelhe as palavras-chave do anúncio da vaga nos bullets e nas habilidades, desde que sejam verdadeiras.",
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
            "No mercado brasileiro, só coloque foto se a empresa exigir expressamente no anúncio da vaga. Na maioria dos casos, a foto não influencia a triagem.",
        },
        {
          question: "Como colocar currículo sem experiência profissional?",
          answer:
            "Destaque projetos acadêmicos, trabalhos voluntários, cursos online, atividades em negócio familiar e competências desenvolvidas durante seus estudos.",
        },
        {
          question: "Qual fonte usar no currículo?",
          answer:
            "Fontes sans-serif como Arial, Calibri ou Helvetica em tamanho 10 a 12 pt para corpo e 14 a 16 pt para o nome. Evite fontes decorativas.",
        },
        {
          question: "Currículo deve ser enviado em PDF ou Word?",
          answer:
            "Prefira PDF com texto selecionável. Ele preserva a formatação em qualquer dispositivo e é lido corretamente pela maioria dos sistemas ATS.",
        },
        {
          question: "Quanto tempo o recrutador gasta lendo um currículo?",
          answer:
            "Pesquisas de mercado indicam de 6 a 10 segundos na primeira triagem. Por isso, cargo, experiência recente e habilidades-chave precisam estar visíveis no topo.",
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
        {
          title: "Primeiro emprego: Especialistas dão dicas para fazer um currículo matador",
          publisher: "CNN Brasil",
          url: "https://www.cnnbrasil.com.br/economia/macroeconomia/primeiro-emprego-especialistas-dao-dicas-para-fazer-um-curriculo-matador/",
          accessedAt: "2026-08-04",
        },
        {
          title: "Os erros que fazem um currículo perder a atenção do recrutador em segundos",
          publisher: "Valor Econômico",
          url: "https://valor.globo.com/patrocinado/pressworks/noticia/2026/07/30/os-erros-que-fazem-um-curriculo-perder-a-atencao-do-recrutador-em-segundos-1.ghtml",
          accessedAt: "2026-08-04",
        },
        {
          title: "Action Verbs for Resumes",
          publisher: "Harvard Law School - OPIA",
          url: "https://hls.harvard.edu/bernard-koteen-office-of-public-interest-advising/opia-job-search-toolkit/action-verbs/",
          accessedAt: "2026-08-04",
        },
        {
          title: "Triagem de currículos: como fazer e otimizar o processo",
          publisher: "Blog Caju",
          url: "https://blog.caju.com.br/cultura-organizacional/triagem-de-curriculos/",
          accessedAt: "2026-08-04",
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
