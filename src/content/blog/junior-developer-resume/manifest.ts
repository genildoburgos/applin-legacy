import { defineBlogArticle } from "../types";

export const articleManifest = defineBlogArticle({
  articleId: "junior-developer-resume",
  translations: {
    "pt-BR": {
      contentLoader: () => import("./pt").then((module) => module.default),
      slug: "curriculo-para-programador-junior",
      primaryTopicId: "programador-junior",
      status: "published",
      title: "Currículo para Programador Júnior: como se destacar e conseguir entrevistas",
      media: {
        coverHorizontal: "https://cdn.applin.com.br/blog/articles/junior-developer-resume/cover-horizontal.webp",
        coverSquare: "https://cdn.applin.com.br/blog/articles/junior-developer-resume/cover-square.webp",
        coverAlt: "Currículo para Programador Júnior: como se destacar e conseguir entrevistas",
      },
      description:
        "Veja como montar um currículo tech para desenvolvedor júnior. Aprenda a destacar stack, projetos no GitHub e competências técnicas.",
      excerpt:
        "Estratégias práticas para desenvolvedores iniciantes apresentarem tecnologias e projetos práticos no currículo.",
      category: "Carreira & Nichos",
      cluster: "carreira",
      searchIntent: "informational",
      primaryQuestion: "Como fazer um currículo para programador júnior sem experiência anterior?",
      editorial: {
        source: "legacy",
        priority: "A",
        primaryKeyword: "curriculo programador junior",
        secondaryKeywords: [],
        contentRole: "pillar",
        targetMarket: "BR",
      },
      commercialTarget: "/servicos",
      recommendedOn: ["/servicos"],
      persona: "programador",
      relatedArticleIds: ["simple-professional-resume", "ai-resume-writing"],
      publishedAt: "2026-07-24",
      updatedAt: "2026-08-04",
      reviewedAt: "2026-08-04",
      readingTime: "11 min",
      authorName: "Genildo Burgos",
      heroAnswer:
        "No currículo para programador júnior, liste linguagens e frameworks em destaque no topo e descreva projetos práticos em bullets curtos com problema resolvido, tecnologias utilizadas e resultado alcançado.",
      tags: ["programador júnior", "currículo dev", "software engineer", "tecnologia"],
      keyTakeaways: [
        "Agrupe suas competências por categorias: Linguagens, Frameworks, Bancos de Dados e Ferramentas.",
        "Descreva projetos do GitHub em bullets curtos no currículo, combinando ação, tecnologia e resultado.",
        "Mantenha o foco na stack exigida no anúncio da vaga.",
      ],
      faq: [
        {
          question: "Devo colocar link do GitHub no currículo de dev?",
          answer:
            "Sim, coloque no cabeçalho. Porém, descreva também as tecnologias no corpo do texto para que o leitor ATS identifique as palavras-chave.",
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
          title: "Stack Overflow Developer Survey 2025 - Popular Technologies",
          publisher: "Stack Overflow",
          url: "https://survey.stackoverflow.co/2025/",
          accessedAt: "2026-08-04",
        },
        {
          title: "State of the Octoverse - Open Source Projects and Trends",
          publisher: "GitHub",
          url: "https://octoverse.github.com/",
          accessedAt: "2026-08-04",
        },
      ],
    },
  },
});
