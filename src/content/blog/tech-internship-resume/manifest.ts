import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "tech-internship-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-estagio-tecnologia",
      primaryTopicId: "curriculo-estagio-tecnologia",
      status: "published",
      title: "Currículo para Estágio em Tecnologia: como destacar projetos e ser chamado",
      media: {
        coverHorizontal: "https://cdn.applin.com.br/blog/articles/tech-internship-resume/cover-horizontal.webp",
        coverSquare: "https://cdn.applin.com.br/blog/articles/tech-internship-resume/cover-square.webp",
        coverAlt: "Currículo para Estágio em Tecnologia: como destacar projetos e ser chamado"
      },
      description: "Aprenda a montar um currículo para estágio em tecnologia sem experiência formal. Veja como estruturar projetos práticos, GitHub e passar nos filtros ATS.",
      excerpt: "Guia prático para estudantes de tecnologia criarem um currículo de estágio atraente para recrutadores e sistemas ATS.",
      category: "Carreira & Nichos",
      cluster: "carreira",
      searchIntent: "informational",
      primaryQuestion: "Como fazer um currículo para estágio em tecnologia sem experiência formal?",
      editorial: {
        source: "internal",
        priority: "A",
        primaryKeyword: "curriculo estagio tecnologia",
        secondaryKeywords: [
          "estagio ti curriculo",
          "projetos github curriculo",
          "curriculo estudante computacao"
        ],
        contentRole: "satellite",
        parentPillarId: "simple-professional-resume",
        targetMarket: "BR",
        serpValidatedAt: "2026-09-18"
      },
      commercialTarget: "/servicos",
      recommendedOn: [
        "/servicos"
      ],
      persona: "geral",
      relatedArticleIds: ["junior-developer-resume", "internship-resume"],
      publishedAt: "2026-09-18",
      updatedAt: "2026-09-18",
      reviewedAt: "2026-09-18",
      readingTime: "8 min",
      authorName: "Genildo Burgos",
      heroAnswer: "No currículo para estágio em tecnologia, priorize sua formação com previsão de formatura, repositórios com projetos práticos no GitHub e ferramentas que você domina, demonstrando capacidade de execução e fundamentos sólidos.",
      tags: [
        "estágio em TI",
        "estágio tecnologia",
        "programação",
        "currículo ATS",
        "projetos GitHub"
      ],
      keyTakeaways: [
        "Destaque a previsão de formatura (mês e ano) no topo: é requisito legal para contratos de estágio.",
        "Transforme projetos acadêmicos e pessoais em experiência prática, detalhando stack, deploy e código aberto.",
        "Garanta que as tecnologias citadas nas competências apareçam em texto no PDF para passar na triagem ATS.",
        "Mantenha o currículo em página única, coluna simples e com links clicáveis para GitHub e LinkedIn."
      ],
      faq: [
        {
          question: "Posso incluir projetos pessoais e de bootcamps no currículo de estágio?",
          answer: "Sim. Projetos práticos com link para o código no GitHub e deploy funcional na Vercel ou Render comprovam suas habilidades técnicas melhor do que apenas listar tecnologias."
        },
        {
          question: "Preciso de link do GitHub e LinkedIn no currículo de TI?",
          answer: "Sim, ambos são fundamentais. O LinkedIn valida sua trajetória acadêmica e o GitHub permite que os avaliadores técnicos inspecionem a organização do seu código e commits."
        },
        {
          question: "O que colocar no objetivo se eu ainda não sei se prefiro Front-end ou Back-end?",
          answer: "Use um objetivo de Engenharia de Software ou Full Stack (ex: Estágio em Desenvolvimento de Software | JavaScript, TypeScript e bancos de dados relacionais), demonstrando versatilidade."
        },
        {
          question: "Recrutadores de estágio em tecnologia exigem experiência formal prévia?",
          answer: "Não. As empresas avaliam proatividade, curiosidade intelectual e fundamentos de programação. Projetos autorais bem documentados preenchem a lacuna da carteira de trabalho."
        }
      ],
      sources: [
        {
          title: "Lei nº 11.788, de 25 de setembro de 2008 (Lei do Estágio)",
          publisher: "Presidência da República",
          url: "https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2008/lei/l11788.htm",
          accessedAt: "2026-09-18"
        },
        {
          title: "Boas práticas para triagem e currículos tech na Gupy",
          publisher: "Gupy",
          url: "https://www.gupy.io/blog-do-emprego/boas-praticas-curriculo-gupy",
          accessedAt: "2026-09-18"
        }
      ]
    }
  }
});