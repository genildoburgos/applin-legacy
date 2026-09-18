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
        coverHorizontal: "/images/blog/articles/tech-internship-resume/cover-horizontal.webp",
        coverSquare: "/images/blog/articles/tech-internship-resume/cover-square.webp",
        coverAlt: "Currículo para Estágio em Tecnologia: como destacar projetos e ser chamado"
      },
      description: "Aprenda a montar um currículo para estágio em tecnologia sem experiência formal. Veja como estruturar projetos práticos, GitHub e passar nos filtros ATS.",
      excerpt: "Guia prático para estudantes de tecnologia criarem um currículo de estágio atraente para recrutadores e sistemas ATS.",
      category: "Guias de Profissões",
      cluster: "primeiro-emprego",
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
      readingTime: "6 min",
      authorName: "Genildo Burgos",
      heroAnswer: "No currículo para estágio em tecnologia, priorize sua formação, repositórios com projetos práticos no GitHub e ferramentas que você domina, demonstrando capacidade de execução.",
      tags: [
        "estágio",
        "tecnologia",
        "programação",
        "primeiro emprego",
        "currículo ATS"
      ],
      keyTakeaways: [
        "Destaque o ano previsto de formatura no topo do currículo.",
        "Inclua links para repositórios com código limpo e README explicativo no GitHub.",
        "Adicione projetos acadêmicos e pessoais como comprovação prática de habilidades."
      ],
      faq: [
        {
          question: "Posso incluir projetos pessoais e de bootcamps no currículo de estágio?",
          answer: "Sim. Projetos práticos com link para o código e deploy funcional comprovam suas habilidades técnicas melhor do que apenas listar ferramentas."
        },
        {
          question: "Preciso de link do GitHub e LinkedIn no currículo de TI?",
          answer: "Sim, ambos são essenciais. O LinkedIn valida sua trajetória acadêmica e o GitHub permite que os avaliadores técnicos vejam a qualidade do seu código."
        }
      ],
      sources: []
    }
  }
});